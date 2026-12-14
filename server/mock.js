// Mode cadangan: MOCK_AI=true di server/.env.
// Meniru bentuk SDK Gemini (ai.interactions.create) tanpa memanggil Google,
// jadi dipakai kalau kuota habis, internet bermasalah, atau belum punya API key.
//
// Untuk latihan error handling, sisipkan kode ini di pesan:
//   #429 → rate limit, #401 → API key salah, #500 → server AI error, #timeout → terlalu lama

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let counter = 0;

function fakeError(name, status, message) {
  const err = new Error(message);
  err.name = name;
  err.status = status;
  return err;
}

function textOf(input) {
  if (typeof input === "string") return input;
  return JSON.stringify(input);
}

async function checkTriggers(text, options = {}) {
  if (text.includes("#timeout")) {
    await wait(options.timeout ?? 15000);
    throw fakeError("APIConnectionTimeoutError", undefined, "Request timed out (mock)");
  }
  if (text.includes("#429")) throw fakeError("RateLimitError", 429, "rate_limit_exceeded (mock)");
  if (text.includes("#401")) throw fakeError("AuthenticationError", 401, "API key not valid (mock)");
  if (text.includes("#500")) throw fakeError("InternalServerError", 500, "api_error (mock)");
}

function makeReply(params) {
  const question = textOf(params.input);
  const lanjutan = params.previous_interaction_id ? " (melanjutkan percakapan sebelumnya)" : "";
  return `[MOCK]${lanjutan} Ini jawaban tiruan untuk: "${question}". Set MOCK_AI=false di server/.env untuk memakai Gemini.`;
}

async function* streamEvents(id, reply) {
  yield { event_type: "interaction.created", interaction: { id } };
  for (const word of reply.split(" ")) {
    await wait(60);
    yield { event_type: "step.delta", index: 0, delta: { type: "text", text: word + " " } };
  }
  yield { event_type: "interaction.completed", interaction: { id } };
}

export const mockAI = {
  interactions: {
    async create(params, options) {
      const question = textOf(params.input);
      await wait(800);
      await checkTriggers(question, options);
      const id = `mock-${++counter}`;
      const reply = makeReply(params);
      if (params.stream) return streamEvents(id, reply);
      return { id, output_text: reply };
    },
  },
};