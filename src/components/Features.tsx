import React from 'react';
import { Clock, TrendingUp, RefreshCw, Shield, Zap, Eye } from 'lucide-react';

const Features = () => {
  const features = [
    {
      icon: Clock,
      title: 'Real-time Evidence Collection',
      description: 'Continuously gather and analyze information from multiple sources as events unfold.',
      benefits: ['Live data monitoring', 'Instant updates', 'Dynamic source tracking'],
      color: 'from-blue-500 to-cyan-500'
    },
    {
      icon: TrendingUp,
      title: 'Advanced Trust Analysis',
      description: 'Sophisticated algorithms evaluate source credibility and information reliability.',
      benefits: ['Source reputation scoring', 'Bias detection', 'Confidence metrics'],
      color: 'from-green-500 to-emerald-500'
    },
    {
      icon: RefreshCw,
      title: 'Intelligent Query Refinement',
      description: 'Automatically improve and expand queries for more comprehensive verification.',
      benefits: ['Context-aware suggestions', 'Semantic understanding', 'Iterative improvement'],
      color: 'from-purple-500 to-indigo-500'
    },
    {
      icon: Shield,
      title: 'Multi-layer Verification',
      description: 'Cross-reference information across multiple independent sources and methods.',
      benefits: ['Source triangulation', 'Fact cross-checking', 'Evidence correlation'],
      color: 'from-orange-500 to-red-500'
    },
    {
      icon: Zap,
      title: 'Lightning-fast Processing',
      description: 'Optimized AI models deliver results in seconds, not minutes or hours.',
      benefits: ['Sub-second responses', 'Parallel processing', 'Efficient algorithms'],
      color: 'from-yellow-500 to-orange-500'
    },
    {
      icon: Eye,
      title: 'Transparent Methodology',
      description: 'Full visibility into the verification process with detailed explanations.',
      benefits: ['Step-by-step breakdown', 'Source citations', 'Confidence explanations'],
      color: 'from-teal-500 to-green-500'
    }
  ];

  return (
    <section id="features" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Powerful Features</h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Our autonomous verification system combines cutting-edge AI technology with robust 
            verification methodologies to deliver unparalleled accuracy and reliability.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="group bg-gray-50 rounded-2xl p-8 hover:bg-white hover:shadow-2xl transition-all duration-300 border border-gray-100">
              {/* Icon */}
              <div className={`inline-flex p-4 rounded-xl bg-gradient-to-r ${feature.color} shadow-lg group-hover:scale-110 transition-transform duration-300 mb-6`}>
                <feature.icon className="w-8 h-8 text-white" />
              </div>

              {/* Content */}
              <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-indigo-600 transition-colors">
                {feature.title}
              </h3>
              
              <p className="text-gray-600 mb-6 leading-relaxed">
                {feature.description}
              </p>

              {/* Benefits */}
              <div className="space-y-2">
                {feature.benefits.map((benefit, i) => (
                  <div key={i} className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                    <span className="text-sm text-gray-600 font-medium">{benefit}</span>
                  </div>
                ))}
              </div>

              {/* Hover Effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/5 to-purple-600/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
            </div>
          ))}
        </div>

        {/* Stats Section */}
        <div className="mt-20 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-3xl p-12 text-white">
          <div className="text-center mb-8">
            <h3 className="text-3xl font-bold mb-4">Performance Metrics</h3>
            <p className="text-indigo-100 max-w-2xl mx-auto">
              Our system delivers exceptional performance across key verification metrics
            </p>
          </div>
          
          <div className="grid md:grid-cols-4 gap-8 text-center">
            {[
              { stat: '99.7%', label: 'Accuracy Rate' },
              { stat: '<2s', label: 'Response Time' },
              { stat: '50+', label: 'Data Sources' },
              { stat: '24/7', label: 'Availability' }
            ].map((metric, index) => (
              <div key={index} className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
                <div className="text-3xl font-bold mb-2">{metric.stat}</div>
                <div className="text-indigo-100">{metric.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Features;