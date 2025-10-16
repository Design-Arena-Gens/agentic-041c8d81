# CT Scan vs MRI AI Analysis Application

This application uses AI and machine learning to analyze medical images, specifically distinguishing between CT scans and MRI images with detailed technical analysis.

## 📋 Description

This project provides an intelligent medical imaging analysis tool that uses computer vision and machine learning algorithms to classify and analyze CT scans and MRI images. The application extracts key image features, provides detailed technical analysis, and offers clinical insights.

## 🌐 Live Deployment

- **Application**: https://agentic-041c8d81.vercel.app
- **Backend API**: https://app-czdzwpfz.fly.dev
- **GitHub Repository**: https://github.com/Design-Arena-Gens/agentic-041c8d81

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed on your system:

- [Node.js](https://nodejs.org/) (version 16 or higher)
- [Python](https://www.python.org/) (version 3.10 or higher)
- [Poetry](https://python-poetry.org/) for Python dependency management
- [npm](https://www.npmjs.com/) for JavaScript dependencies
- A modern web browser

### Installation

1. Clone this repository:
   ```bash
   git clone https://github.com/Design-Arena-Gens/agentic-041c8d81.git
   cd agentic-041c8d81/medical-imaging-app
   ```

2. **Backend Setup**:
   ```bash
   cd backend
   poetry install
   poetry run fastapi dev app/main.py
   ```

3. **Frontend Setup** (in a new terminal):
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:5173`

## 📁 Project Structure

```
medical-imaging-app/
├── backend/                 # FastAPI backend
│   ├── app/
│   │   ├── main.py         # Main application with AI/ML analysis
│   │   └── __init__.py
│   ├── pyproject.toml      # Python dependencies
│   └── poetry.lock
└── frontend/               # React frontend
    ├── src/
    │   ├── App.tsx         # Main application component
    │   ├── components/ui/  # shadcn/ui components
    │   └── main.tsx
    ├── package.json        # JavaScript dependencies
    └── vite.config.ts      # Vite configuration
```

## 🎨 Features

- **AI-Powered Classification**: Automatically detects whether an image is a CT scan or MRI
- **Confidence Scoring**: Provides probability scores for both CT and MRI classifications
- **Image Quality Assessment**: Evaluates image quality based on contrast and edge definition
- **Tissue Analysis**: Analyzes tissue characteristics specific to the scan type
- **Technical Parameters**: Extracts and displays mean intensity, contrast, and edge definition
- **Clinical Recommendations**: Provides AI-generated insights and recommendations
- **Modern UI**: Beautiful, responsive interface with gradient backgrounds and smooth animations
- **Real-time Processing**: Instant analysis upon image upload
- **Cross-browser Compatible**: Works on all modern browsers
- **Mobile Responsive**: Fully functional on mobile devices

## 🔬 How It Works

The application uses machine learning algorithms to analyze medical images:

1. **Image Preprocessing**: Converts uploaded images to grayscale for consistent analysis
2. **Feature Extraction**: Calculates key characteristics including:
   - Mean and standard deviation of pixel intensity
   - Edge density using Canny edge detection
   - Histogram analysis for intensity distribution
   - Contrast measurements using image resizing and statistical analysis
3. **Classification Algorithm**: Uses a scoring system based on extracted features to determine scan type
4. **Analysis Generation**: Provides comprehensive insights on image quality, tissue characteristics, and recommendations

## 📚 Technologies Used

### Backend Technologies
- **FastAPI**: Modern, high-performance Python web framework
- **OpenCV**: Computer vision and image processing library
- **NumPy**: Numerical computing for efficient array operations
- **Scikit-learn**: Machine learning utilities
- **Pillow**: Python Imaging Library for image manipulation

### Frontend Technologies
- **React**: Component-based UI library
- **TypeScript**: Type-safe JavaScript for better development experience
- **Tailwind CSS**: Utility-first CSS framework
- **shadcn/ui**: Beautiful, accessible UI component library
- **Lucide React**: Modern icon library
- **Vite**: Next-generation frontend build tool

### Deployment
- **Fly.io**: Backend deployment platform
- **Vercel**: Frontend deployment and hosting
- **GitHub**: Version control and repository hosting

## 🔌 API Endpoints

- **GET /healthz**: Health check endpoint to verify backend status
- **POST /api/analyze**: Upload and analyze a single medical image
  - Input: Image file (multipart/form-data)
  - Output: Classification results and detailed analysis
- **GET /api/history**: Retrieve analysis history
- **POST /api/compare**: Compare two medical images (CT and MRI)
  - Input: Two image files (multipart/form-data)
  - Output: Comparative analysis and differences

## ⚠️ Important Notice

This tool is designed for **educational and research purposes only**. The AI analysis provided by this application should **NOT** be used as a substitute for professional medical diagnosis or advice. Always consult with qualified healthcare professionals for accurate medical imaging interpretation and clinical decisions.

## 🤝 Contributing

Contributions are welcome! Please feel free to:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/medical-analysis-enhancement`)
3. Commit your changes (`git commit -m 'Add enhanced tissue analysis'`)
4. Push to the branch (`git push origin feature/medical-analysis-enhancement`)
5. Open a Pull Request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🤖 AI Generation Info

- **Generated by**: Devin AI Agent
- **Repository**: https://github.com/Design-Arena-Gens/agentic-041c8d81
- **Devin Session**: https://app.devin.ai/sessions/ec5ac16b93284d88ae4d5397d0976737
- **Created by**: Design Arena Founders (@grxxce)

---

*Built with AI-powered code generation and deployed automatically to production.*
