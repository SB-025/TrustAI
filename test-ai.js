// test-ollama.js

const response = await fetch(
  "https://ollama.com/api/chat",
  {
    method: "POST",
    headers: {
      "Authorization": `Bearer bb83cc050206477aa6bfaa822c8bcc13.5Zi76DdpiTii7StfsdTlTFjQ`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "minimax-m3",
      messages: [
        {
          role: "user",
          content: "Say hello"
        }
      ],
      stream: false
    })
  }
);

const data = await response.json();

console.log(data);