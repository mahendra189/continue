Update Endpoint (POST /update):
curl -X POST "http://localhost:8000/update" -H "Content-Type: application/json" -d '{"context_id": "test-context-1", "text": "This is a sample chat history. It has multiple sentences."}'

Continue Endpoint (POST /continue):
curl -X POST "http://localhost:8000/continue" -H "Content-Type: application/json" -d '{"context_id": "test-context-1", "prompt": "What was discussed earlier?"}'

Chat Endpoint (POST /chat):
curl -X POST "http://localhost:8000/chat" -H "Content-Type: application/json" -d '{"context_id": "test-context-1", "prompt": "Summarize the previous conversation.", "history": []}'