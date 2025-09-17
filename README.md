# Teaching Assistant

An AI-powered educational platform that helps teachers and students interact with educational content through intelligent chat, quiz generation, and resource management.

## Features

### For Teachers
- **Class Management**: Upload and manage class transcripts
- **Resource Management**: Upload and organize educational resources (PDFs, documents)
- **AI Quiz Generation**: Automatically generate quizzes from class content
- **Student Progress Tracking**: View and analyze student quiz results
- **Interactive Chat**: AI-powered chat with uploaded documents

### For Students
- **Resource Access**: Browse and interact with educational materials
- **AI Study Assistant**: Chat with AI about course materials
- **Quiz Taking**: Take quizzes with instant AI-powered feedback
- **Progress Tracking**: View quiz scores and results

## Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **AI Integration**: Azure OpenAI API
- **PDF Processing**: PDF.js
- **Storage**: Browser localStorage
- **Deployment**: GitHub Pages

## Setup Instructions

1. **Configure AI Settings**:
   - Click the ⚙️ Settings button
   - Enter your Azure OpenAI endpoint
   - Enter your API key
   - Enter your deployment name (e.g., gpt-4o-mini)
   - Test the connection

2. **Start Using**:
   - Choose Teacher or Student role
   - Upload content (teachers) or browse resources (students)
   - Interact with AI chat features
   - Generate or take quizzes

## Live Demo

Visit the live application: [Teaching Assistant](https://your-username.github.io/teaching-assistant)

## Local Development

1. Clone the repository:
```bash
git clone https://github.com/your-username/teaching-assistant.git
cd teaching-assistant
```

2. Open `index.html` in your browser or serve with a local server:
```bash
# Using Python
python -m http.server 8000

# Using Node.js
npx http-server
```

3. Navigate to `http://localhost:8000`

## Configuration

The application requires Azure OpenAI API credentials. Configure these through the Settings panel:

- **Endpoint**: Your Azure OpenAI resource endpoint
- **API Key**: Your Azure OpenAI API key
- **Deployment Name**: Your model deployment name

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For issues and questions, please create an issue in the GitHub repository.