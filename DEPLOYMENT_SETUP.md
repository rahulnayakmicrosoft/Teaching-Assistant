# Azure OpenAI Deployment Setup

## The 404 Error Fix

The 404 error you're seeing means the deployment name is incorrect or doesn't exist in your Azure OpenAI resource.

## How to Find Your Deployment Name

1. **Go to Azure Portal**: https://portal.azure.com
2. **Find your Azure OpenAI resource**: `rahulnayak-aifoundry1`
3. **Go to "Deployments" or "Model deployments"**
4. **Look for your deployed models** - you'll see names like:
   - `gpt-4`
   - `gpt-35-turbo`
   - `gpt-4o`
   - Or custom names you created

## Common Deployment Names
- `gpt-4` (most common)
- `gpt-35-turbo` 
- `gpt-4o`
- `gpt-4-32k`

## Steps to Fix

1. **Open the app in your browser**
2. **Click "Settings"**
3. **In the new "Deployment Name" field, enter your actual deployment name**
4. **Click "Save"**
5. **Try the simulation again**

## Testing
After entering the correct deployment name, the app will now:
- Show a specific error message if the deployment is still wrong
- Display authentication errors if the API key is wrong
- Work correctly if everything is configured properly

## Debug Console
Open browser Developer Tools (F12) and check the Console tab for detailed error messages and API call logs.