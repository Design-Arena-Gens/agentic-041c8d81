import { useState } from 'react'
import './App.css'
import { Upload, Activity, FileImage, Layers, Brain } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'

interface AnalysisResult {
  classification: {
    scan_type: string
    confidence: number
    ct_probability: number
    mri_probability: number
  }
  analysis: {
    image_quality: string
    tissue_characteristics: string
    technical_parameters: {
      mean_intensity: number
      contrast: number
      edge_definition: number
    }
    recommendations: string[]
  }
  filename: string
  image_dimensions: {
    width: number
    height: number
  }
}

function App() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      setError(null)
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleAnalyze = async () => {
    if (!selectedFile) {
      setError('Please select an image file first')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append('file', selectedFile)

      const response = await fetch(`${API_URL}/api/analyze`, {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        throw new Error('Failed to analyze image')
      }

      const data = await response.json()
      setAnalysisResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred during analysis')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setSelectedFile(null)
    setPreviewUrl(null)
    setAnalysisResult(null)
    setError(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Brain className="w-12 h-12 text-indigo-600" />
            <h1 className="text-4xl font-bold text-gray-900">Medical Imaging AI Analysis</h1>
          </div>
          <p className="text-lg text-gray-600">CT Scan vs MRI Classification and Analysis</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="w-5 h-5" />
                Upload Medical Image
              </CardTitle>
              <CardDescription>
                Upload a CT scan or MRI image for AI-powered analysis
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-indigo-400 transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="file-upload"
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <FileImage className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                  <p className="text-sm text-gray-600 mb-2">
                    Click to upload or drag and drop
                  </p>
                  <p className="text-xs text-gray-500">
                    PNG, JPG, JPEG or DICOM images
                  </p>
                </label>
              </div>

              {previewUrl && (
                <div className="space-y-4">
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="w-full h-64 object-contain bg-gray-900 rounded-lg"
                  />
                  <div className="flex gap-2">
                    <Button
                      onClick={handleAnalyze}
                      disabled={loading}
                      className="flex-1"
                    >
                      {loading ? (
                        <>
                          <Activity className="w-4 h-4 mr-2 animate-spin" />
                          Analyzing...
                        </>
                      ) : (
                        <>
                          <Activity className="w-4 h-4 mr-2" />
                          Analyze Image
                        </>
                      )}
                    </Button>
                    <Button onClick={handleReset} variant="outline">
                      Reset
                    </Button>
                  </div>
                </div>
              )}

              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          {analysisResult && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Layers className="w-5 h-5" />
                  Classification Result
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center p-6 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg text-white">
                  <p className="text-sm opacity-90 mb-2">Detected Scan Type</p>
                  <h3 className="text-3xl font-bold mb-3">
                    {analysisResult.classification.scan_type}
                  </h3>
                  <Badge variant="secondary" className="text-lg px-4 py-1">
                    {analysisResult.classification.confidence}% Confidence
                  </Badge>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>CT Scan Probability</span>
                      <span className="font-semibold">
                        {analysisResult.classification.ct_probability}%
                      </span>
                    </div>
                    <Progress value={analysisResult.classification.ct_probability} className="h-2" />
                  </div>

                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>MRI Scan Probability</span>
                      <span className="font-semibold">
                        {analysisResult.classification.mri_probability}%
                      </span>
                    </div>
                    <Progress value={analysisResult.classification.mri_probability} className="h-2" />
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <p className="text-sm text-gray-600">
                    <strong>Image:</strong> {analysisResult.filename}
                  </p>
                  <p className="text-sm text-gray-600">
                    <strong>Dimensions:</strong> {analysisResult.image_dimensions.width} x{' '}
                    {analysisResult.image_dimensions.height}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {analysisResult && (
          <Card>
            <CardHeader>
              <CardTitle>Detailed Analysis</CardTitle>
              <CardDescription>
                Comprehensive AI-powered analysis of the medical image
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="quality" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="quality">Image Quality</TabsTrigger>
                  <TabsTrigger value="tissue">Tissue Analysis</TabsTrigger>
                  <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
                </TabsList>

                <TabsContent value="quality" className="space-y-4 mt-4">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h4 className="font-semibold mb-2">Quality Assessment</h4>
                    <p className="text-gray-700">{analysisResult.analysis.image_quality}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white p-4 rounded-lg border">
                      <p className="text-sm text-gray-600 mb-1">Mean Intensity</p>
                      <p className="text-2xl font-bold text-indigo-600">
                        {analysisResult.analysis.technical_parameters.mean_intensity}
                      </p>
                    </div>
                    <div className="bg-white p-4 rounded-lg border">
                      <p className="text-sm text-gray-600 mb-1">Contrast</p>
                      <p className="text-2xl font-bold text-indigo-600">
                        {analysisResult.analysis.technical_parameters.contrast}
                      </p>
                    </div>
                    <div className="bg-white p-4 rounded-lg border">
                      <p className="text-sm text-gray-600 mb-1">Edge Definition</p>
                      <p className="text-2xl font-bold text-indigo-600">
                        {analysisResult.analysis.technical_parameters.edge_definition}%
                      </p>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="tissue" className="mt-4">
                  <div className="bg-green-50 p-6 rounded-lg">
                    <h4 className="font-semibold mb-3 text-lg">Tissue Characteristics</h4>
                    <p className="text-gray-700 leading-relaxed">
                      {analysisResult.analysis.tissue_characteristics}
                    </p>
                  </div>
                </TabsContent>

                <TabsContent value="recommendations" className="mt-4">
                  <div className="space-y-3">
                    {analysisResult.analysis.recommendations.map((rec, index) => (
                      <div key={index} className="bg-purple-50 p-4 rounded-lg border-l-4 border-purple-500">
                        <p className="text-gray-700">{rec}</p>
                      </div>
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        )}

        <div className="mt-8 text-center text-sm text-gray-600">
          <p>
            This tool uses AI and machine learning to analyze medical images. Results are for
            educational and research purposes only.
          </p>
        </div>
      </div>
    </div>
  )
}

export default App
