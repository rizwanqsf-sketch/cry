# API Routing System - Smart Model Selection

## 🎯 Overview

This system automatically routes tasks to the most appropriate AI model based on:
1. **Task type** (web development, simple tasks, complex failures)
2. **Cost optimization** (Gemini free tier → DeepSeek low cost → OpenAI emergency)
3. **Performance requirements** (coding quality, language support, reliability)

## 🔧 Configuration

### Primary Model: Gemini (FREE tier)
- **Model**: `gemini/gemini-1.5-flash`
- **Use for**: Web development, coding, design tasks
- **Priority**: HIGH
- **Cost**: FREE (60 requests/day)

### Secondary Model: DeepSeek (Lowest paid cost)
- **Model**: `deepseek/deepseek-chat`
- **Use for**: Simple tasks, translations, content creation
- **Priority**: MEDIUM
- **Cost**: $0.14 per 1M tokens

### Emergency Model: OpenAI (When others fail)
- **Model**: `openai/gpt-4`
- **Use for**: Complex failures, critical tasks
- **Priority**: LOW
- **Cost**: Monitor carefully

## 📊 Task Routing Logic

### 1. Web Development Tasks → Gemini
```javascript
// Keywords that trigger Gemini routing
const GEMINI_KEYWORDS = [
  'web', 'website', 'frontend', 'backend', 'react', 'node',
  'javascript', 'html', 'css', 'tailwind', 'api', 'database',
  'deploy', 'hostinger', 'github', 'git', 'code', 'programming',
  'development', 'software', 'app', 'application', 'ui', 'ux',
  'design', 'interface', 'responsive', 'mobile', 'desktop'
];
```

### 2. Simple Tasks → DeepSeek
```javascript
// Keywords that trigger DeepSeek routing
const DEEPSEEK_KEYWORDS = [
  'translate', 'urdu', 'arabic', 'content', 'article', 'blog',
  'description', 'summary', 'explain', 'simple', 'basic', 'easy',
  'process', 'organize', 'categorize', 'list', 'check', 'verify',
  'test', 'monitor', 'backup', 'upload', 'download', 'file',
  'document', 'pdf', 'image', 'photo', 'video', 'audio'
];
```

### 3. Complex Failures → OpenAI
```javascript
// Conditions that trigger OpenAI routing
const OPENAI_CONDITIONS = [
  'Gemini failed 3 times',
  'DeepSeek failed 3 times',
  'Critical business logic',
  'High-stakes decision making',
  'Legal/compliance content',
  'Security-sensitive code'
];
```

## ⚙️ Implementation

### API Routing Function
```python
def route_task(task_description, task_history=None):
    """
    Route task to appropriate AI model based on content and history.
    
    Args:
        task_description (str): Description of the task
        task_history (list): Previous task results (optional)
    
    Returns:
        str: Model name to use
    """
    # Check for web development keywords
    web_keywords = ['web', 'code', 'develop', 'program', 'api', 'database']
    if any(keyword in task_description.lower() for keyword in web_keywords):
        return 'gemini/gemini-1.5-flash'
    
    # Check for simple task keywords
    simple_keywords = ['simple', 'basic', 'check', 'verify', 'list', 'organize']
    if any(keyword in task_description.lower() for keyword in simple_keywords):
        return 'deepseek/deepseek-chat'
    
    # Check task history for failures
    if task_history:
        gemini_failures = sum(1 for task in task_history if task.get('model') == 'gemini' and not task.get('success'))
        deepseek_failures = sum(1 for task in task_history if task.get('model') == 'deepseek' and not task.get('success'))
        
        if gemini_failures >= 3 and deepseek_failures >= 3:
            return 'openai/gpt-4'
    
    # Default to Gemini for web tasks, DeepSeek for others
    return 'gemini/gemini-1.5-flash' if 'web' in task_description.lower() else 'deepseek/deepseek-chat'
```

### Usage Tracking
```python
class UsageTracker:
    def __init__(self):
        self.gemini_usage = 0
        self.deepseek_usage = 0
        self.openai_usage = 0
        
        # Daily limits
        self.GEMINI_DAILY_LIMIT = 60  # Free tier limit
        self.DEEPSEEK_MONTHLY_TOKENS = 1000000  # 1M tokens
        self.OPENAI_MONTHLY_COST_LIMIT = 10.00  # $10/month
    
    def can_use_gemini(self):
        """Check if Gemini is available within free tier limits."""
        return self.gemini_usage < self.GEMINI_DAILY_LIMIT
    
    def record_usage(self, model, tokens=0):
        """Record usage for cost tracking."""
        if model == 'gemini':
            self.gemini_usage += 1
        elif model == 'deepseek':
            self.deepseek_usage += tokens
        elif model == 'openai':
            self.openai_usage += tokens
    
    def get_cost_estimate(self):
        """Get estimated cost for current usage."""
        gemini_cost = 0  # Free tier
        deepseek_cost = (self.deepseek_usage / 1000000) * 1.40  # $1.40 per 1M tokens
        openai_cost = (self.openai_usage / 1000) * 0.06  # $0.06 per 1K tokens (GPT-4)
        
        return {
            'gemini': gemini_cost,
            'deepseek': round(deepseek_cost, 4),
            'openai': round(openai_cost, 4),
            'total': round(gemini_cost + deepseek_cost + openai_cost, 4)
        }
```

## 🚀 Usage Examples

### Example 1: Web Development Task
```python
task = "Create a React component for user dashboard with Tailwind CSS"
model = route_task(task)  # Returns 'gemini/gemini-1.5-flash'
```

### Example 2: Simple Task
```python
task = "Translate this paragraph from English to Urdu"
model = route_task(task)  # Returns 'deepseek/deepseek-chat'
```

### Example 3: After Multiple Failures
```python
task_history = [
    {'model': 'gemini', 'success': False, 'task': 'Fix database connection'},
    {'model': 'gemini', 'success': False, 'task': 'Fix database connection'},
    {'model': 'gemini', 'success': False, 'task': 'Fix database connection'},
    {'model': 'deepseek', 'success': False, 'task': 'Fix database connection'},
    {'model': 'deepseek', 'success': False, 'task': 'Fix database connection'},
    {'model': 'deepseek', 'success': False, 'task': 'Fix database connection'},
]

task = "Fix MongoDB connection issue in Node.js application"
model = route_task(task, task_history)  # Returns 'openai/gpt-4'
```

## 📈 Cost Optimization Rules

### Rule 1: Always use Gemini first for web development
- **Reason**: FREE tier available
- **Limit**: 60 requests/day
- **Fallback**: DeepSeek when limit reached

### Rule 2: Use DeepSeek for simple tasks
- **Reason**: Lowest paid cost ($0.14 per 1M tokens)
- **Use cases**: Translations, content creation, data processing
- **Advantage**: Good Arabic/Urdu support

### Rule 3: Use OpenAI only as last resort
- **Reason**: Highest cost
- **Conditions**: 
  1. Both Gemini and DeepSeek failed multiple times
  2. Critical business logic required
  3. High-quality code generation needed
- **Monitoring**: Track cost carefully

### Rule 4: Monitor usage and switch automatically
```python
def smart_router(task_description, tracker):
    """
    Smart router with usage tracking and automatic switching.
    """
    # Check Gemini availability
    if tracker.can_use_gemini() and 'web' in task_description.lower():
        return 'gemini/gemini-1.5-flash'
    
    # Use DeepSeek for simple tasks or when Gemini limit reached
    simple_keywords = ['simple', 'basic', 'translate', 'content']
    if any(keyword in task_description.lower() for keyword in simple_keywords):
        return 'deepseek/deepseek-chat'
    
    # Default to DeepSeek (cheaper than OpenAI)
    return 'deepseek/deepseek-chat'
```

## 🔒 Error Handling and Fallbacks

### Fallback Strategy
```python
def execute_with_fallback(task, max_retries=3):
    """
    Execute task with automatic fallback between models.
    """
    models_to_try = ['gemini/gemini-1.5-flash', 'deepseek/deepseek-chat', 'openai/gpt-4']
    
    for attempt in range(max_retries):
        for model in models_to_try:
            try:
                result = execute_task(task, model)
                if result['success']:
                    return result
            except Exception as e:
                print(f"Attempt {attempt + 1} with {model} failed: {e}")
                continue
    
    # All models failed
    raise Exception(f"All models failed after {max_retries} attempts")
```

### Retry Logic
```python
def execute_with_retry(task, model, max_retries=3):
    """
    Execute task with retry logic for transient failures.
    """
    for attempt in range(max_retries):
        try:
            result = execute_task(task, model)
            return result
        except Exception as e:
            if attempt == max_retries - 1:
                raise  # Last attempt failed
            print(f"Attempt {attempt + 1} failed, retrying...")
            time.sleep(2 ** attempt)  # Exponential backoff
    
    raise Exception(f"Failed after {max_retries} retries")
```

## 📊 Monitoring Dashboard

### Usage Metrics to Track
1. **Daily Gemini requests**: Stay under 60
2. **DeepSeek token usage**: Monitor cost
3. **OpenAI cost**: Keep under $10/month
4. **Success rates per model**: Track performance
5. **Response times**: Ensure good user experience

### Alert Thresholds
```python
ALERT_THRESHOLDS = {
    'gemini_daily_usage': 50,  # Alert at 50/60 requests
    'deepseek_monthly_tokens': 800000,  # Alert at 800K/1M tokens
    'openai_monthly_cost': 8.00,  # Alert at $8/$10
    'error_rate': 0.05,  # Alert if >5% errors
    'response_time_ms': 10000,  # Alert if >10 seconds
}
```

## 🎯 Best Practices

### 1. Task Classification
- **Classify tasks before routing**
- **Use keyword matching for simple classification**
- **Consider task complexity and requirements**

### 2. Cost Management
- **Set monthly budget limits**
- **Monitor usage daily**
- **Implement alerts for approaching limits**

### 3. Performance Optimization
- **Cache frequent responses**
- **Use appropriate model for task type**
- **Implement retry logic for failures**

### 4. Quality Assurance
- **Validate outputs from each model**
- **Track success rates**
- **Continuously improve routing logic**

## 🔄 Continuous Improvement

### Feedback Loop
```python
def improve_routing(task, chosen_model, result):
    """
    Learn from task execution to improve future routing.
    """
    # Store task execution data
    execution_data = {
        'task': task,
        'chosen_model': chosen_model,
        'success': result['success'],
        'quality_score': result.get('quality_score', 0),
        'response_time': result.get('response_time', 0),
        'timestamp': datetime.now()
    }
    
    # Update routing rules based on performance
    if result['success'] and result.get('quality_score', 0) > 0.8:
        # Good result, reinforce this model for similar tasks
        reinforce_model_for_task_type(task, chosen_model)
    elif not result['success']:
        # Failed, try different model next time
        avoid_model_for_task_type(task, chosen_model)
```

## 🚀 Getting Started

### 1. Configure Models
```bash
# Update OpenClaw configuration
openclaw configure

# Or edit config file manually
nano ~/.openclaw/openclaw.json
```

### 2. Test Routing
```python
# Test with sample tasks
test_tasks = [
    "Create a login page with React",
    "Translate this text to Arabic",
    "Fix database connection error",
]

for task in test_tasks:
    model = route_task(task)
    print(f"Task: {task[:50]}... -> Model: {model}")
```

### 3. Monitor Usage
```python
tracker = UsageTracker()

# Track usage
tracker.record_usage('gemini')
tracker.record_usage('deepseek', tokens=1500)
tracker.record_usage('openai', tokens=2000)

# Check costs
costs = tracker.get_cost_estimate()
print(f"Total estimated cost: ${costs['total']}")
```

## 📞 Support

If you encounter issues:
1. **Check model availability**: Ensure models are configured correctly
2. **Review usage limits**: Check if free tier limits are reached
3. **Test with simple tasks**: Verify basic functionality
4. **Check error logs**: Look for specific error messages

For additional help:
- **Documentation**: [OpenClaw Docs](https://docs.openclaw.ai)
- **Community**: [Discord](https://discord.com/invite/clawd)
- **GitHub**: [Issues](https://github.com/openclaw/openclaw/issues)

---

**Smart API routing ensures optimal performance at minimal cost!** 🚀