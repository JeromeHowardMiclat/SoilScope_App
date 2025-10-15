import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-react-native';
import { bundleResourceIO } from '@tensorflow/tfjs-react-native';

// Type definition for model type
export type ModelType = 'soil' | 'plant';

export async function loadModel(type: ModelType): Promise<tf.LayersModel> {
  await tf.ready();

  if (type === 'soil') {
    return await loadSoilModel();
  } else {
    return await loadPlantModel();
  }
}

async function loadSoilModel(): Promise<tf.LayersModel> {
  console.log('🪴 Loading Soil model...');
  
  try {
    const modelJson = require('../../assets/models/soil_classifier_model_js/model.json');
    const weightFiles = [
      require('../../assets/models/soil_classifier_model_js/group1-shard1of7.bin'),
      require('../../assets/models/soil_classifier_model_js/group1-shard2of7.bin'),
      require('../../assets/models/soil_classifier_model_js/group1-shard3of7.bin'),
      require('../../assets/models/soil_classifier_model_js/group1-shard4of7.bin'),
      require('../../assets/models/soil_classifier_model_js/group1-shard5of7.bin'),
      require('../../assets/models/soil_classifier_model_js/group1-shard6of7.bin'),
      require('../../assets/models/soil_classifier_model_js/group1-shard7of7.bin'),
    ];

    console.log('Attempting to fix soil model JSON...');
    
    // Create a deep copy of the model JSON
    const fixedModelJson = JSON.parse(JSON.stringify(modelJson));
    
    // ✅ FIX: Added optional chaining and null checks
    if (fixedModelJson?.modelTopology?.model_config?.config?.layers?.[0]) {
      const inputLayer = fixedModelJson.modelTopology.model_config.config.layers[0];
      if (inputLayer.config?.batch_shape && !inputLayer.config.batchInputShape) {
        inputLayer.config.batchInputShape = inputLayer.config.batch_shape;
        delete inputLayer.config.batch_shape;
        console.log('Fixed InputLayer batch_shape');
      }
    }

    // ✅ FIX: Removed trailing comma that could cause issues
    const model = await tf.loadLayersModel(bundleResourceIO(fixedModelJson, weightFiles), {
      strict: false
    });
    
    console.log('✅ Soil model loaded successfully with fixes!');
    return model;
  } catch (error) {
    console.error('Soil model loading failed:', error);
    
    // Proper error handling for TypeScript
    if (error instanceof Error) {
      throw new Error(`Soil model unavailable: ${error.message}. Please reconvert the model with TensorFlow.js compatibility.`);
    } else {
      throw new Error('Soil model unavailable due to an unknown error.');
    }
  }
}

async function loadPlantModel(): Promise<tf.LayersModel> {
  console.log('🌿 Loading Plant Disease model...');
  
  try {
    // Updated paths for the new optimized plant model
    const modelJson = require('../../assets/models/plant_model_tfjs/model.json');
    
    const weightFiles = [
      require('../../assets/models/plant_model_tfjs/group1-shard1of5.bin'),
      require('../../assets/models/plant_model_tfjs/group1-shard2of5.bin'),
      require('../../assets/models/plant_model_tfjs/group1-shard3of5.bin'),
      require('../../assets/models/plant_model_tfjs/group1-shard4of5.bin'),
      require('../../assets/models/plant_model_tfjs/group1-shard5of5.bin'),
    ];

    // Load the new optimized plant model - should work without compatibility issues!
    const model = await tf.loadLayersModel(bundleResourceIO(modelJson, weightFiles));
    
    console.log('✅ Plant model loaded successfully!');
    
    // Verify the model input shape (should be [null, 128, 128, 3])
    console.log('Plant model input shape:', model.inputs[0].shape);
    console.log('Plant model output shape:', model.outputs[0].shape);
    
    return model;
  } catch (error) {
    console.error('Plant model loading failed:', error);
    
    // Proper error handling for TypeScript
    if (error instanceof Error) {
      throw new Error(`Plant model unavailable: ${error.message}`);
    } else {
      throw new Error('Plant model unavailable due to an unknown error.');
    }
  }
}