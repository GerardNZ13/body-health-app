// Bug fixed with the restored "Update workout suggestions" button: the library request capped the
// AI's reply at 2,000 tokens, less than one whole library, so a real reply was cut off mid-JSON and rejected.
import { test, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { fetchAndUpdateExerciseLibrary } from '../src/services/ai.js'
import { EXERCISES_BASELINE } from '../src/data/exercises.js'
import { AI_LIBRARY } from './fixtures/aiLibrary.js'

// The built-in library is the size a whole library reply comes to; four characters per token
// is the usual rough rate for English JSON, and a low estimate of the tokens it needs.
const WHOLE_LIBRARY_TOKENS = Math.ceil(JSON.stringify(EXERCISES_BASELINE).length / 4)

const realFetch = globalThis.fetch
afterEach(() => { globalThis.fetch = realFetch })

/** Replace fetch with one that keeps the request body and answers like the provider with a library. */
function captureRequest(provider) {
  const sent = []
  const reply = JSON.stringify(AI_LIBRARY)
  globalThis.fetch = async (_url, init) => {
    sent.push(JSON.parse(init.body))
    const json = provider === 'openai'
      ? { choices: [{ message: { content: reply } }] }
      : { candidates: [{ content: { parts: [{ text: reply }] }, finishReason: 'STOP' }] }
    return new Response(JSON.stringify(json), { status: 200, headers: { 'Content-Type': 'application/json' } })
  }
  return sent
}

for (const [provider, capOf] of [
  ['gemini', (body) => body.generationConfig.maxOutputTokens],
  ['openai', (body) => body.max_tokens],
]) {
  test(`a library refresh through ${provider} leaves room for a whole library in the reply`, async () => {
    const sent = captureRequest(provider)
    await fetchAndUpdateExerciseLibrary(provider, 'test-key', [], [])
    assert.equal(sent.length, 1)
    assert.ok(
      capOf(sent[0]) >= WHOLE_LIBRARY_TOKENS,
      `reply cap ${capOf(sent[0])} is below the ${WHOLE_LIBRARY_TOKENS} tokens a whole library needs`
    )
  })
}
