import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useState } from 'react';

// Backend URL - change this to your computer's IP for mobile testing
const BACKEND_URL = 'http://10.0.10.131:5000'; // Replace with your IP

export default function App() {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const callAPI = async (endpoint: string, method = 'GET', body?: any) => {
    setLoading(true);
    try {
      const response = await fetch(`${BACKEND_URL}${endpoint}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await response.json();
      setResult(data);
    } catch (error) {
      Alert.alert('Error', `Failed to call API: ${error}`);
      setResult({ error: error.toString() });
    } finally {
      setLoading(false);
    }
  };

  const testHealth = () => callAPI('/api/health');
  const getStatistics = () => callAPI('/api/quality/statistics');

  const createSampleProduct = () => {
    const sampleProduct = {
      name: "Áo Thun Test Mobile",
      category: "Fashion",
      brand: "Test Brand",
      price: 199000,
      description: "Áo thun cotton cao cấp cho test mobile",
      images: [{
        url: "https://example.com/test-image.jpg",
        isPrimary: true
      }],
      reviews: [{
        text: "Sản phẩm tốt, chất lượng ổn",
        rating: 4
      }]
    };
    callAPI('/api/products', 'POST', sampleProduct);
  };

  const analyzeQuality = async () => {
    try {
      // First create a product
      const productResponse = await fetch(`${BACKEND_URL}/api/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: "Áo Thun Test Mobile",
          category: "Fashion",
          brand: "Test Brand",
          price: 199000,
          description: "Áo thun cotton cao cấp cho test mobile",
          images: [{
            url: "https://example.com/test-image.jpg",
            isPrimary: true
          }],
          reviews: [{
            text: "Sản phẩm tốt, chất lượng ổn",
            rating: 4
          }]
        }),
      });
      const productData = await productResponse.json();

      if (productData.success && productData.data._id) {
        // Now analyze the created product
        setTimeout(() => {
          callAPI(`/api/quality/analyze/${productData.data._id}`);
        }, 500);
      } else {
        Alert.alert('Error', 'Failed to create product for analysis');
      }
    } catch (error) {
      Alert.alert('Error', `Failed to analyze quality: ${error}`);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>AI Product Analyzer Mobile</Text>

      <ScrollView style={styles.buttonContainer}>
        <TouchableOpacity style={styles.button} onPress={testHealth}>
          <Text style={styles.buttonText}>Test API Health</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={createSampleProduct}>
          <Text style={styles.buttonText}>Create Sample Product</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={analyzeQuality}>
          <Text style={styles.buttonText}>Analyze Product Quality</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={getStatistics}>
          <Text style={styles.buttonText}>Get Quality Statistics</Text>
        </TouchableOpacity>
      </ScrollView>

      {loading && <Text style={styles.loading}>Loading...</Text>}

      {result && (
        <ScrollView style={styles.resultContainer}>
          <Text style={styles.resultTitle}>Result:</Text>
          <Text style={styles.resultText}>
            {JSON.stringify(result, null, 2)}
          </Text>
        </ScrollView>
      )}

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingTop: 50,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  buttonContainer: {
    paddingHorizontal: 20,
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loading: {
    textAlign: 'center',
    fontSize: 16,
    color: '#666',
    marginVertical: 20,
  },
  resultContainer: {
    flex: 1,
    backgroundColor: '#fff',
    margin: 20,
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  resultText: {
    fontSize: 12,
    fontFamily: 'monospace',
    color: '#666',
  },
});
