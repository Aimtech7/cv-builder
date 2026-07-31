export const AIChatSession = {
  sendMessage: async (prompt) => {
    try {
      const response = await fetch('/api/generate-ai-content', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt }),
      });

      const data = await response.json();
      const responseText = data.text || '';

      return {
        response: {
          text: () => responseText,
        },
      };
    } catch (err) {
      console.error('Error sending message to AI service:', err);
      return {
        response: {
          text: () => '[]',
        },
      };
    }
  },
};
