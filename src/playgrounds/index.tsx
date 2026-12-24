import type { ComponentType } from 'react';
import GradientDescent from './GradientDescent';
import Overfitting from './Overfitting';
import Metrics from './Metrics';
import KMeans from './KMeans';
import NeuralNet from './NeuralNet';
import Convolution from './Convolution';
import Tokenizer from './Tokenizer';
import Embeddings from './Embeddings';
import Attention from './Attention';
import Sampling from './Sampling';
import Rag from './Rag';
import QLearning from './QLearning';
import LowRank from './LowRank';
import ShapeLab from './ShapeLab';
import Grpo from './Grpo';
import VectorDb from './VectorDb';

export const playgrounds: Record<string, ComponentType> = {
  'gradient-descent': GradientDescent,
  overfitting: Overfitting,
  metrics: Metrics,
  kmeans: KMeans,
  'neural-net': NeuralNet,
  convolution: Convolution,
  tokenizer: Tokenizer,
  embeddings: Embeddings,
  attention: Attention,
  sampling: Sampling,
  rag: Rag,
  'q-learning': QLearning,
  svd: LowRank,
  shapes: ShapeLab,
  grpo: Grpo,
  vectordb: VectorDb,
};
