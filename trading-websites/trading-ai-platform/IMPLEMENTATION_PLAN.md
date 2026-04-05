# Implementation Plan: Smart API Routing System

## 🎯 Goal
Implement automatic routing of tasks to appropriate AI models:
1. **Web development tasks** → Gemini (FREE tier)
2. **Simple tasks** → DeepSeek (Lowest paid cost)
3. **Complex failures** → OpenAI (Emergency only)

## 📋 Phase 1: Configuration Update (Immediate)

### Step 1: Update OpenClaw Configuration
```bash
# Backup current config
cp ~/.openclaw/openclaw.json ~/.openclaw/openclaw.json.backup

# Edit configuration
nano ~/.openclaw/openclaw.json
```

### Step 2: Add Model Configuration
Add this to the `agents.defaults` section:
```json
"model": {
  "primary": "gemini/gemini-1.5-flash",
  "fallback": "deepseek/deepseek-chat",
  "emergency": "openai/gpt-4"
},
"taskRouting": {
  "webDevelopment": "gemini/gemini-1.5-flash",
  "simpleTasks": "deepseek/deepseek-chat",
  "complexFailures": "openai/gpt-4"
}
```

### Step 3: Verify Configuration
```bash
# Restart OpenClaw gateway
openclaw gateway restart

# Check configuration
openclaw status
```

## 📋 Phase 2: Smart Router Implementation

### Step 1: Create Router Script
```bash
cd /root/.openclaw/workspace/trading-ai-platform
python3 smart_api_router.py
```

### Step 2: Test with Sample Tasks
```python
# Test the router
router = SmartAPIRouter()

test_tasks = [
    "Create React component",  # Should use Gemini
    "Translate to Urdu",       # Should use DeepSeek
    "Fix critical bug",        # Should use OpenAI if others failed
]

for task in test_tasks:
    model = router.get_best_model(task)
    print(f"Task: {task} -> Model: {model}")
```

### Step 3: Integrate with Existing System
```python
# In your main automation scripts
from smart_api_router import SmartAPIRouter

router = SmartAPIRouter()

def process_task(task_description):
    # Get best model for this task
    model = router.get_best_model(task_description)
    
    # Execute task with selected model
    result = execute_with_model(task_description, model)
    
    # Record execution for learning
    router.record_execution(
        task_description, 
        model, 
        result['success'],
        result.get('tokens_used', 0)
    )
    
    return result
```

## 📋 Phase 3: Usage Tracking & Cost Optimization

### Step 1: Implement Daily Limits
```python
# Track Gemini free tier usage
GEMINI_DAILY_LIMIT = 60
gemini_usage_today = 0

def can_use_gemini():
    return gemini_usage_today < GEMINI_DAILY_LIMIT
```

### Step 2: Automatic Switching
```python
def get_model_for_task(task):
    if is_web_development_task(task) and can_use_gemini():
        return "gemini"
    elif is_simple_task(task):
        return "deepseek"
    else:
        return "deepseek"  # Default to lowest cost
```

### Step 3: Cost Monitoring
```python
# Monthly cost limits
MAX_MONTHLY_COST = 10.00  # $10 per month
current_month_cost = 0.0

def check_cost_limit():
    return current_month_cost < MAX_MONTHLY_COST
```

## 📋 Phase 4: Error Handling & Fallbacks

### Step 1: Implement Retry Logic
```python
def execute_with_fallback(task, max_retries=3):
    models_to_try = ["gemini", "deepseek", "openai"]
    
    for model in models_to_try:
        for attempt in range(max_retries):
            try:
                result = execute_task(task, model)
                if result['success']:
                    return result
            except Exception as e:
                print(f"Attempt {attempt+1} with {model} failed: {e}")
                continue
    
    raise Exception("All models failed")
```

### Step 2: Failure Detection
```python
def detect_failure_pattern(task_history):
    # Check for repeated failures
    failure_count = sum(1 for task in task_history if not task['success'])
    
    if failure_count >= 3:
        return "SWITCH_TO_OPENAI"
    else:
        return "CONTINUE_CURRENT"
```

## 📋 Phase 5: Monitoring & Reporting

### Step 1: Create Dashboard
```python
def generate_usage_report():
    stats = {
        'gemini_usage': f"{gemini_usage_today}/{GEMINI_DAILY_LIMIT}",
        'deepseek_tokens': deepseek_token_count,
        'openai_cost': f"${current_month_cost:.2f}",
        'success_rate': calculate_success_rate(),
        'recommendations': generate_recommendations()
    }
    
    return stats
```

### Step 2: Alert System
```python
def check_alerts():
    alerts = []
    
    if gemini_usage_today >= 50:  # 50/60
        alerts.append("Gemini usage approaching daily limit")
    
    if current_month_cost >= 8.00:  # $8/$10
        alerts.append("Monthly cost approaching limit")
    
    return alerts
```

## 📋 Phase 6: Integration with Trading AI Platform

### Step 1: Backend Integration
```javascript
// In backend/app.js
const SmartRouter = require('./utils/smartRouter');

const router = new SmartRouter();

app.post('/api/process-task', async (req, res) => {
    const { task } = req.body;
    
    // Get best model for task
    const model = router.getBestModel(task);
    
    // Process with selected model
    const result = await processWithModel(task, model);
    
    // Record for learning
    router.recordExecution(task, model, result.success);
    
    res.json(result);
});
```

### Step 2: Frontend Integration
```javascript
// In frontend/src/services/api.js
class TaskProcessor {
    constructor() {
        this.router = new SmartRouter();
    }
    
    async processTask(task) {
        // Get model recommendation
        const model = this.router.getModelForTask(task);
        
        // Show model being used
        console.log(`Processing with: ${model}`);
        
        // Execute task
        const result = await this.executeTask(task, model);
        
        return result;
    }
}
```

## 📋 Phase 7: Testing & Validation

### Test 1: Web Development Tasks
```bash
# Should use Gemini
python3 -c "
from smart_api_router import SmartAPIRouter
router = SmartAPIRouter()
task = 'Create React component with Tailwind CSS'
print(f'Task: {task}')
print(f'Model: {router.get_best_model(task)}')
"
```

### Test 2: Simple Tasks
```bash
# Should use DeepSeek
python3 -c "
from smart_api_router import SmartAPIRouter
router = SmartAPIRouter()
task = 'Translate this text to Arabic'
print(f'Task: {task}')
print(f'Model: {router.get_best_model(task)}')
"
```

### Test 3: Failure Handling
```bash
# Simulate failures and check fallback
python3 test_failure_handling.py
```

## 📋 Phase 8: Deployment

### Step 1: Update Environment Variables
```bash
# Add to .env file
GEMINI_API_KEY=AIzaSyBkoUYQ3twAXYk2JnJYiYFtIMC4VSsG4-U
DEEPSEEK_API_KEY=YOUR_DEEPSEEK_API_KEY_HERE
OPENAI_API_KEY=YOUR_OPENAI_API_KEY_HERE
```

### Step 2: Deploy to Hostinger
```bash
# Copy router files
scp smart_api_router.py user@hostinger-vps:/var/www/trading-ai-platform/

# Update configuration
ssh user@hostinger-vps "cd /var/www/trading-ai-platform && npm install"

# Restart services
ssh user@hostinger-vps "pm2 restart trading-ai-backend"
```

## 📋 Phase 9: Maintenance & Optimization

### Monthly Tasks:
1. **Review usage patterns**
2. **Adjust routing rules**
3. **Update cost limits**
4. **Optimize model selection**

### Weekly Tasks:
1. **Check success rates**
2. **Review error logs**
3. **Update keyword lists**
4. **Backup router state**

### Daily Tasks:
1. **Monitor Gemini usage**
2. **Check cost alerts**
3. **Review recommendations**
4. **Save router state**

## 🚀 Expected Results

### After Implementation:
1. **Cost reduction**: 60-80% lower API costs
2. **Better performance**: Right model for right task
3. **Automatic optimization**: Learns from experience
4. **Reliable fallbacks**: Handles failures gracefully

### Key Metrics to Track:
1. **Monthly API cost**: Target < $10
2. **Task success rate**: Target > 90%
3. **Gemini utilization**: Maximize free tier
4. **Response time**: Average < 5 seconds

## 🆘 Troubleshooting

### Common Issues:
1. **Gemini not available**: Check daily limit
2. **Model selection wrong**: Update keyword lists
3. **Cost too high**: Adjust routing rules
4. **Failures increasing**: Review error patterns

### Solutions:
1. **Reset daily counters**: `gemini_usage_today = 0`
2. **Update configuration**: Edit `openclaw.json`
3. **Review task history**: Analyze patterns
4. **Adjust thresholds**: Modify failure detection

## 📞 Support

### If issues persist:
1. **Check logs**: `pm2 logs trading-ai-backend`
2. **Test manually**: Run `smart_api_router.py` directly
3. **Review configuration**: Verify `.env` and `openclaw.json`
4. **Contact support**: Use GitHub issues or email

### Resources:
- **Documentation**: `API_ROUTING_SYSTEM.md`
- **Code**: `smart_api_router.py`
- **Configuration**: `openclaw.json`
- **Examples**: Test scripts in repository

---

**Implementation timeline: 2-3 hours**
**Expected cost savings: 60-80%**
**Performance improvement: 30-50%**

**Ready to implement!** 🚀