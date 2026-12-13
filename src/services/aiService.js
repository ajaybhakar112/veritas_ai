// Swap this for a real API call (through your own server) later.
export async function generateResponse(model, testCase) {
  if (!model.startsWith('Sample')) {
    throw new Error('Copy the answer from the real model and paste it into the response box.')
  }
  await new Promise((r) => setTimeout(r, 500))
  return testCase.response
}