import React from 'react';
import { Database, Search, CheckCircle, GitBranch, ArrowRight } from 'lucide-react';

const HowItWorks = () => {
  const agents = [
    {
      name: 'Collector Agent',
      icon: Database,
      color: 'from-blue-500 to-blue-600',
      description: 'Systematically gathers information from multiple sources',
      responsibilities: [
        'Web scraping and data extraction',
        'API integration and data fetching',
        'Source identification and cataloging',
        'Initial data preprocessing'
      ]
    },
    {
      name: 'Verifier Agent',
      icon: Search,
      color: 'from-green-500 to-green-600',
      description: 'Analyzes collected data for accuracy and reliability',
      responsibilities: [
        'Cross-reference multiple sources',
        'Fact-checking and validation',
        'Bias detection and analysis',
        'Confidence scoring'
      ]
    },
    {
      name: 'Coordinator Agent',
      icon: GitBranch,
      color: 'from-purple-500 to-purple-600',
      description: 'Orchestrates the verification process and synthesizes results',
      responsibilities: [
        'Agent communication management',
        'Result aggregation and synthesis',
        'Quality control and oversight',
        'Final report generation'
      ]
    }
  ];

  const workflow = [
    { step: 1, title: 'Query Input', desc: 'User submits verification request' },
    { step: 2, title: 'Collection', desc: 'Collector gathers relevant data' },
    { step: 3, title: 'Verification', desc: 'Verifier analyzes information' },
    { step: 4, title: 'Coordination', desc: 'Coordinator synthesizes results' },
    { step: 5, title: 'Output', desc: 'Verified information delivered' }
  ];

  return (
    <section id="how-it-works" className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">How It Works</h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Our autonomous verification system employs three specialized AI agents that work in harmony 
            to ensure information accuracy and reliability.
          </p>
        </div>

        {/* Agents Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {agents.map((agent, index) => (
            <div key={index} className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden">
              <div className={`bg-gradient-to-r ${agent.color} p-6 text-white`}>
                <div className="flex items-center space-x-4">
                  <div className="bg-white/20 p-3 rounded-lg">
                    <agent.icon className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold">{agent.name}</h3>
                </div>
              </div>
              
              <div className="p-6">
                <p className="text-gray-600 mb-6">{agent.description}</p>
                
                <h4 className="font-semibold text-gray-900 mb-3">Key Responsibilities:</h4>
                <ul className="space-y-2">
                  {agent.responsibilities.map((responsibility, i) => (
                    <li key={i} className="flex items-start space-x-2">
                      <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-gray-600">{responsibility}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

        {/* Workflow Process */}
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h3 className="text-2xl font-bold text-gray-900 text-center mb-8">Verification Workflow</h3>
          
          <div className="flex flex-col lg:flex-row items-center justify-between space-y-6 lg:space-y-0 lg:space-x-4">
            {workflow.map((item, index) => (
              <React.Fragment key={index}>
                <div className="flex flex-col items-center text-center space-y-3 flex-1">
                  <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xl font-bold shadow-lg">
                    {item.step}
                  </div>
                  <h4 className="font-semibold text-gray-900">{item.title}</h4>
                  <p className="text-sm text-gray-600 max-w-xs">{item.desc}</p>
                </div>
                
                {index < workflow.length - 1 && (
                  <div className="hidden lg:block">
                    <ArrowRight className="w-6 h-6 text-gray-400" />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;