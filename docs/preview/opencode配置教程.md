---
title: opencode配置教程
createTime: 2026/04/22 15:51:39
---



## 1. 官方配置实例
 
```json title="opencode.json"
{                                                              
  "$schema": "https://opencode.ai/config.json", // 语法说明书                                                      

  "provider": {  // 定义所有可用模型提供商
    "deepseek": { // AI服务厂商                                                      
      "npm": "@ai-sdk/openai-compatible", // 调用模型的适配器                                                        
      "name": "deepseek",  // provider 的内部标识                                                      
      "options": {                                                      
        "baseURL": "https://api.deepseek.com/v1", // api                                                        
        "apiKey": "sk-xxxx" // key                                                        
      },                                                        
      "models": { // 指定当前默认使用的模型
        "deepseek-chat": {  // AI厂商模型名称                                                        
          "name": "deepseek-chat"  // opencode内部显示的AI模型名称                                                        
        }                                                        
      }                                                        
    }                                                        
  },                                                    

  "model": "deepseek/deepseek-chat" // provider名 / models中的key                                                   
}                                                  
```


## 2. 语法详解






## 3. 实战接入第三方

```json title="opencode.json"
{                                                                                                  
"$schema": "https://opencode.ai/config.json", // 语法说明书                                                                                                                              

"provider": { // 配置厂商配置                                                                                                                                                        
	"codex-asxs":{                                                                                                                                                                              
  “codex-asxs”：{                                                                                                                                                                             
		"npm": "@ai-sdk/openai-compatible",                                                                                                                                                                                
		"name": "codex-asxs",                                                                                                                                                                                  
		"options":{                                                                                                                                                                                
			"baseURL": "https://api.asxs.top/v1",                                                                                                                                                                
			"apiKey": "sk-e6221befccc01fb76aa86d78bb3adae6"                                                                                                                                                        
		},                                                                                                                                                
		"models": {                                                                                                                                      
			"codex-5.4-xhigh":{                                                                                            
				"name": "codex-5.4-xhigh"                                                                                  
			}                                                                        
			
		}                                                        
		
	}                                        

  },                  
	"model": "codex-asxs/codex-5.4-xhigh"              
}              

```


## 4. 嵌套配置

```json title="opencode.json"    
{    
  "provider": {    
    "openai": {    
      "options": {  
        "baseURL": "https://api.asxs.top/v1",  
        "apiKey": "sk-e6221befccc01fb76aa86d78bb3adae6"      
      },    
      "models": {  
        "gpt-5.1": {  
          "name": "GPT-5.1",  
          "limit": {  
            "context": 400000,  
            "output": 128000  
          },  
          "options": {  
            "store": false  
          },  
          "variants": {  
            "low": {},  
            "medium": {},  
            "high": {}  
          }  
        },  
        "gpt-5.1-codex": {  
          "name": "GPT-5.1 Codex",  
          "limit": {    
            "context": 400000,    
            "output": 128000      
          },      
          "options": {      
            "store": false      
          },      
          "variants": {      
            "low": {},      
            "medium": {},      
            "high": {}      
          }      
        },      
        "gpt-5.1-codex-max": {    
          "name": "GPT-5.1 Codex Max",    
          "limit": {    
            "context": 400000,    
            "output": 128000    
          },    
          "options": {    
            "store": false    
          },      
          "variants": {    
            "low": {},    
            "medium": {},    
            "high": {}    
          }    
        },    
        "gpt-5.1-codex-mini": {    
          "name": "GPT-5.1 Codex Mini",    
          "limit": {    
            "context": 400000,    
            "output": 128000    
          },    
          "options": {      
            "store": false      
          },      
          "variants": {      
            "low": {},      
            "medium": {},      
            "high": {}      
          }      
        },      
        "gpt-5.2": {      
          "name": "GPT-5.2",      
          "limit": {      
            "context": 400000,      
            "output": 128000      
          },      
          "options": {      
            "store": false      
          },      
          "variants": {      
            "low": {},      
            "medium": {},      
            "high": {},      
            "xhigh": {}      
          }      
        },    
        "gpt-5.2-codex": {              
  "gpt-5.2-codex": {            }          
          "name": "GPT-5.2 Codex",                    
          "limit": {                        
            "context": 400000,                        
            "output": 128000                        
          },                        
          "options": {                        
            "store": false                        
          },                        
          "variants": {                        
            "low": {},                        
            "medium": {},                        
            "high": {},                        
            "xhigh": {}                        
          }                        
        },                        
        "gpt-5.3-codex": {                        
          "name": "GPT-5.3 Codex",                        
          "limit": {                        
            "context": 400000,                        
            "output": 128000                        
          },                        
          "options": {                        
            "store": false                        
          },                        
          "variants": {                        
            "low": {},                        
            "medium": {},                        
            "high": {},                        
            "xhigh": {}                        
          }                        
        },                        
        "gpt-5.4": {                        
          "name": "GPT-5.4",                        
          "limit": {                        
            "context": 1050000,                        
            "output": 128000                        
          },                        
          "options": {                                
            "store": false                                            
          },                            
          "variants": {                        
            "low": {},                        
            "medium": {},                        
            "high": {},                        
            "xhigh": {}                          
          }                        
        },                        
        "gpt-5.4-mini": {                        
          "name": "GPT-5.4 Mini",                        
          "limit": {                        
            "context": 400000,                        
            "output": 128000                        
          },                        
          "options": {                        
            "store": false                        
          },                        
          "variants": {                        
            "low": {},                        
            "medium": {},                        
            "high": {},                        
            "xhigh": {}                        
          }                        
        },                        
      }                        
    }                        
  },                        
  "agent": {                        
    "build": {                        
      "options": {                        
        "store": false                        
      }                        
    },                        
    "plan": {                        
      "options": {                        
        "store": false                        
      }                        
    }                    
  },    
  "$schema": "https://opencode.ai/config.json"
}
```