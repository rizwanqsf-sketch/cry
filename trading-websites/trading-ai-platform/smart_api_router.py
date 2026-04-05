#!/usr/bin/env python3
"""
Smart API Router for Trading AI Platform
Automatically routes tasks to appropriate AI model based on:
1. Task type (web development, simple tasks, complex failures)
2. Cost optimization (Gemini free → DeepSeek low cost → OpenAI emergency)
3. Performance requirements
"""

import re
import json
import time
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Tuple
import os
from pathlib import Path

class SmartAPIRouter:
    """
    Smart router that selects the best AI model for each task.
    """
    
    def __init__(self, config_path: str = None):
        """
        Initialize the smart router.
        
        Args:
            config_path: Path to configuration file
        """
        self.config = self._load_config(config_path)
        self.usage_tracker = UsageTracker()
        self.task_history = []
        
        # Web development keywords (route to Gemini)
        self.web_dev_keywords = [
            'web', 'website', 'frontend', 'backend', 'react', 'node', 'javascript',
            'html', 'css', 'tailwind', 'api', 'database', 'mongodb', 'express',
            'deploy', 'hostinger', 'github', 'git', 'code', 'programming',
            'development', 'software', 'app', 'application', 'ui', 'ux', 'design',
            'interface', 'responsive', 'mobile', 'desktop', 'component', 'page',
            'route', 'authentication', 'login', 'register', 'dashboard', 'chart',
            'graph', 'real-time', 'websocket', 'server', 'client', 'build', 'compile'
        ]
        
        # Simple task keywords (route to DeepSeek)
        self.simple_task_keywords = [
            'translate', 'urdu', 'arabic', 'content', 'article', 'blog', 'post',
            'description', 'summary', 'explain', 'simple', 'basic', 'easy', 'quick',
            'process', 'organize', 'categorize', 'list', 'check', 'verify', 'test',
            'monitor', 'backup', 'upload', 'download', 'file', 'document', 'pdf',
            'image', 'photo', 'video', 'audio', 'text', 'data', 'information',
            'search', 'find', 'lookup', 'reference', 'guide', 'tutorial', 'help'
        ]
        
        # Complex/emergency keywords (route to OpenAI if others fail)
        self.complex_keywords = [
            'critical', 'emergency', 'urgent', 'important', 'business', 'logic',
            'algorithm', 'complex', 'difficult', 'challenging', 'advanced',
            'optimization', 'performance', 'scalability', 'security', 'encryption',
            'authentication', 'authorization', 'compliance', 'legal', 'regulatory',
            'financial', 'trading', 'investment', 'risk', 'analysis', 'prediction'
        ]
    
    def _load_config(self, config_path: str = None) -> Dict:
        """
        Load configuration from file or use defaults.
        """
        default_config = {
            'models': {
                'primary': 'gemini/gemini-1.5-flash',
                'secondary': 'deepseek/deepseek-chat',
                'emergency': 'openai/gpt-4'
            },
            'limits': {
                'gemini_daily': 60,
                'deepseek_monthly_tokens': 1000000,
                'openai_monthly_cost': 10.00
            },
            'routing': {
                'web_development': 'gemini/gemini-1.5-flash',
                'simple_tasks': 'deepseek/deepseek-chat',
                'complex_failures': 'openai/gpt-4'
            }
        }
        
        if config_path and os.path.exists(config_path):
            try:
                with open(config_path, 'r') as f:
                    user_config = json.load(f)
                    # Merge with defaults
                    default_config.update(user_config)
            except Exception as e:
                print(f"Warning: Could not load config from {config_path}: {e}")
        
        return default_config
    
    def classify_task(self, task_description: str) -> str:
        """
        Classify task based on keywords and content.
        
        Returns:
            'web_development', 'simple_task', or 'complex'
        """
        task_lower = task_description.lower()
        
        # Check for web development keywords
        web_dev_count = sum(1 for keyword in self.web_dev_keywords 
                          if re.search(r'\b' + re.escape(keyword) + r'\b', task_lower))
        
        # Check for simple task keywords
        simple_count = sum(1 for keyword in self.simple_task_keywords 
                          if re.search(r'\b' + re.escape(keyword) + r'\b', task_lower))
        
        # Check for complex keywords
        complex_count = sum(1 for keyword in self.complex_keywords 
                          if re.search(r'\b' + re.escape(keyword) + r'\b', task_lower))
        
        # Determine classification
        if web_dev_count > 0:
            return 'web_development'
        elif simple_count > complex_count:
            return 'simple_task'
        else:
            return 'complex'
    
    def get_best_model(self, task_description: str, consider_history: bool = True) -> str:
        """
        Get the best model for a given task.
        
        Args:
            task_description: Description of the task
            consider_history: Whether to consider task history
        
        Returns:
            Model name to use
        """
        task_class = self.classify_task(task_description)
        
        # Check Gemini availability for web development
        if task_class == 'web_development' and self.usage_tracker.can_use_gemini():
            return self.config['models']['primary']  # Gemini
        
        # For simple tasks or when Gemini not available
        if task_class == 'simple_task':
            return self.config['models']['secondary']  # DeepSeek
        
        # Check for repeated failures
        if consider_history and self._has_repeated_failures(task_description):
            return self.config['models']['emergency']  # OpenAI
        
        # Default based on task class
        if task_class == 'web_development':
            # Gemini preferred but might be at limit
            return self.config['models']['secondary']  # DeepSeek as fallback
        else:
            return self.config['models']['secondary']  # DeepSeek
    
    def _has_repeated_failures(self, task_description: str, threshold: int = 3) -> bool:
        """
        Check if this type of task has failed multiple times.
        """
        if not self.task_history:
            return False
        
        # Find similar tasks in history
        similar_tasks = []
        for task in self.task_history:
            similarity = self._calculate_similarity(task_description, task.get('description', ''))
            if similarity > 0.5:  # 50% similarity threshold
                similar_tasks.append(task)
        
        # Count failures
        failure_count = sum(1 for task in similar_tasks if not task.get('success', True))
        
        return failure_count >= threshold
    
    def _calculate_similarity(self, text1: str, text2: str) -> float:
        """
        Calculate simple text similarity.
        """
        if not text1 or not text2:
            return 0.0
        
        # Convert to lowercase and split into words
        words1 = set(text1.lower().split())
        words2 = set(text2.lower().split())
        
        if not words1 or not words2:
            return 0.0
        
        # Calculate Jaccard similarity
        intersection = len(words1.intersection(words2))
        union = len(words1.union(words2))
        
        return intersection / union if union > 0 else 0.0
    
    def record_execution(self, task_description: str, model_used: str, 
                        success: bool, tokens_used: int = 0, 
                        quality_score: float = 1.0):
        """
        Record task execution for learning and tracking.
        """
        execution_record = {
            'timestamp': datetime.now().isoformat(),
            'description': task_description,
            'model': model_used,
            'success': success,
            'tokens_used': tokens_used,
            'quality_score': quality_score,
            'task_class': self.classify_task(task_description)
        }
        
        self.task_history.append(execution_record)
        
        # Update usage tracker
        if 'gemini' in model_used.lower():
            self.usage_tracker.record_gemini_usage()
        elif 'deepseek' in model_used.lower():
            self.usage_tracker.record_deepseek_usage(tokens_used)
        elif 'openai' in model_used.lower():
            self.usage_tracker.record_openai_usage(tokens_used)
        
        # Keep history manageable
        if len(self.task_history) > 100:
            self.task_history = self.task_history[-100:]
    
    def get_routing_stats(self) -> Dict:
        """
        Get routing statistics and recommendations.
        """
        stats = {
            'total_tasks': len(self.task_history),
            'success_rate': 0,
            'model_usage': {},
            'cost_estimate': self.usage_tracker.get_cost_estimate(),
            'recommendations': []
        }
        
        # Calculate success rate
        if self.task_history:
            successful = sum(1 for task in self.task_history if task.get('success', False))
            stats['success_rate'] = successful / len(self.task_history)
        
        # Calculate model usage
        model_counts = {}
        for task in self.task_history:
            model = task.get('model', 'unknown')
            model_counts[model] = model_counts.get(model, 0) + 1
        
        stats['model_usage'] = model_counts
        
        # Generate recommendations
        if self.usage_tracker.gemini_usage >= 50:  # 50/60 requests
            stats['recommendations'].append(
                "Gemini usage approaching daily limit. Consider switching to DeepSeek."
            )
        
        if self.usage_tracker.deepseek_tokens >= 800000:  # 800K/1M tokens
            stats['recommendations'].append(
                "DeepSeek token usage approaching monthly limit."
            )
        
        if stats['success_rate'] < 0.8:
            stats['recommendations'].append(
                f"Low success rate ({stats['success_rate']:.1%}). Review task routing."
            )
        
        return stats
    
    def save_state(self, filepath: str):
        """
        Save router state to file.
        """
        state = {
            'task_history': self.task_history,
            'usage_tracker': {
                'gemini_usage': self.usage_tracker.gemini_usage,
                'deepseek_tokens': self.usage_tracker.deepseek_tokens,
                'openai_tokens': self.usage_tracker.openai_tokens,
                'last_reset': self.usage_tracker.last_reset.isoformat()
            },
            'config': self.config
        }
        
        try:
            with open(filepath, 'w') as f:
                json.dump(state, f, indent=2)
            print(f"Router state saved to {filepath}")
        except Exception as e:
            print(f"Error saving router state: {e}")
    
    def load_state(self, filepath: str):
        """
        Load router state from file.
        """
        if not os.path.exists(filepath):
            print(f"State file not found: {filepath}")
            return
        
        try:
            with open(filepath, 'r') as f:
                state = json.load(f)
            
            self.task_history = state.get('task_history', [])
            
            usage_data = state.get('usage_tracker', {})
            self.usage_tracker.gemini_usage = usage_data.get('gemini_usage', 0)
            self.usage_tracker.deepseek_tokens = usage_data.get('deepseek_tokens', 0)
            self.usage_tracker.openai_tokens = usage_data.get('openai_tokens', 0)
            
            last_reset_str = usage_data.get('last_reset')
            if last_reset_str:
                self.usage_tracker.last_reset = datetime.fromisoformat(last_reset_str)
            
            print(f"Router state loaded from {filepath}")
        except Exception as e:
            print(f"Error loading router state: {e}")


class UsageTracker:
    """
    Track API usage for cost optimization.
    """
    
    def __init__(self):
        self.gemini_usage = 0
        self.deepseek_tokens = 0
        self.openai_tokens = 0
        self.last_reset = datetime.now()
        
        # Limits
        self.GEMINI_DAILY_LIMIT = 60  # Free tier daily limit
        self.DEEPSEEK_MONTHLY_TOKENS = 1000000  # 1M tokens per month
        self.OPENAI_MONTHLY_TOKENS = 200000  # 200K tokens per month
        
        # Cost rates
        self.DEEPSEEK_COST_PER_MILLION = 1.40  # $1.40 per 1M tokens
        self.OPENAI_COST_PER_THOUSAND = 0.06  # $0.06 per 1K tokens (GPT-4)
    
    def can_use_gemini(self) -> bool:
        """
        Check if Gemini can be used within daily limits.
        """
        # Reset counter if it's a new day
        if datetime.now().date() > self.last_reset.date():
            self.gemini_usage = 0
            self.last_reset = datetime.now()
        
        return self.gemini_usage < self.GEMINI_DAILY_LIMIT
    
    def record_gemini_usage(self):
        """Record Gemini API usage."""
        self.gemini_usage += 1
    
    def record_deepseek_usage(self, tokens: int):
        """Record DeepSeek token usage."""
        self.deepseek_tokens += tokens
    
    def record_openai_usage(self, tokens: int):
        """Record OpenAI token usage."""
        self.openai_tokens += tokens
    
    def get_cost_estimate(self) -> Dict:
        """
        Get estimated cost for current usage.
        """
        gemini_cost = 0.0  # Free tier
        
        deepseek_cost = (self.deepseek_tokens / 1000000) * self.DEEPSEEK_COST_PER_MILLION
        openai_cost = (self.openai_tokens / 1000) * self.OPENAI_COST_PER_THOUSAND
        
        total_cost = gemini_cost + deepseek_cost + openai_cost
        
        return {
            'gemini': round(gemini_cost, 4),
            'deepseek': round(deepseek_cost, 4),
            'openai': round(openai_cost, 4),
            'total': round(total_cost, 4),
            'gemini_usage': f"{self.gemini_usage}/{self.GEMINI_DAILY_LIMIT}",
            'deepseek_tokens': f"{self.deepseek_tokens:,}/{self.DEEPSEEK_MONTHLY_TOKENS:,}",
            'openai_tokens': f"{self.openai_tokens:,}/{self.OPENAI_MONTHLY_TOKENS:,}"
        }
    
    def get_usage_percentage(self) -> Dict:
        """
        Get usage as percentage of limits.
        """
        return {
            'gemini': (self.gemini_usage / self.GEMINI_DAILY_LIMIT) * 100,
            'deepseek': (self.deepseek_tokens / self.DEEPSEEK_MONTHLY_TOKENS) * 100,
            'openai': (self.openai_tokens / self.OPENAI_MONTHLY_TOKENS) * 100
        }


# Example usage and testing
def main():
    """Test the smart API router."""
    router = SmartAPIRouter()
    
    # Test tasks
    test_tasks = [
        "Create a React component for user dashboard with Tailwind CSS",
        "Translate this paragraph from English to Urdu",
        "Fix MongoDB connection issue in Node.js application",
        "Write a simple Python script to backup files",
        "Design a professional UI for trading platform",
        "Explain how WebSocket works in real-time applications",
        "Check if the website is responsive on mobile devices",
        "Create an API endpoint for user authentication",
        "Write content for blog post about AI in trading",
        "Optimize database queries for better performance"
    ]
    
    print("🔧 Smart API Router Test")
    print("=" * 50)
    
    for i, task in enumerate(test_tasks, 1):
        model = router.get_best_model(task)
        task_class = router.classify_task(task)
        
        print(f"\nTask {i}: {task[:60]}...")
        print(f"  Class: {task_class}")
        print(f"  Model: {model}")
        
        # Simulate execution
        success = True  # Simulate success
        tokens = 1000 if 'deepseek' in model else 500  # Simulate token usage
        
        router.record_execution(task, model, success, tokens)
    
    # Show statistics
    print("\n" + "=" * 50)
    print("📊 Routing Statistics")
    print("=" * 50)
    
    stats = router.get_routing_stats()
    print(f"Total tasks processed: {stats['total_tasks']}")
    print(f"Success rate: {stats['success_rate']:.1%}")
    print(f"\nModel usage:")
    for model, count in stats['model_usage'].items():
        print(f"  {model}: {count} tasks")
    
    print(f"\nCost estimate:")
    for model, cost in stats['cost_estimate'].items():
        if model != 'total' and not isinstance(cost, str):
            print(f"  {model}: ${cost}")
    print(f"  Total: ${stats['cost_estimate']['total']}")
    
    print(f"\nUsage:")
    print(f"  Gemini: {stats['cost_estimate']['gemini_usage']}")
    print(f"  DeepSeek: