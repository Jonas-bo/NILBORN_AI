/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from "@google/genai";

// --- MODEL CONFIGURATION ---
const MODELS = {
  'gemini-flash': {
    id: 'gemini-flash',
    name: 'Google Gemini Flash',
    provider: 'Google',
    modelIdForApi: 'gemini-2.5-flash',
    description: 'نموذج قوي وسريع من جوجل لأداء مختلف المهام.',
  },
  'deepseek-chat': {
    id: 'deepseek-chat',
    name: 'DeepSeek V3',
    provider: 'OpenRouter',
    modelIdForApi: 'deepseek/deepseek-chat-v3.1:free',
    description: 'نموذج دردشة متقدم ومجاني عبر منصة OpenRouter.',
  },
  'glm-4.5-air': {
    id: 'glm-4.5-air',
    name: 'GLM-4.5-Air',
    provider: 'OpenRouter',
    modelIdForApi: 'z-ai/glm-4.5-air:free',
    description: 'نموذج جديد ومميز من Z-AI لأداء المهام المعقدة.',
  },
  'qwen-3.5': {
    id: 'qwen-3.5',
    name: 'Qwen 3.5 (235B)',
    provider: 'OpenRouter',
    modelIdForApi: 'qwen/qwen3-235b-a22b:free',
    description: 'نموذج ضخم من Alibaba Cloud بقدرات استثنائية.',
  },
  'llama-3.3': {
    id: 'llama-3.3',
    name: 'Llama 3.3 (70B)',
    provider: 'OpenRouter',
    modelIdForApi: 'meta-llama/llama-3.3-70b-instruct:free',
    description: 'أحدث إصدارات Llama من Meta، محسن للمحادثة.',
  },
  'gemma-3': {
    id: 'gemma-3',
    name: 'Gemma 3 (12B)',
    provider: 'OpenRouter',
    modelIdForApi: 'google/gemma-3-12b-it:free',
    description: 'نموذج من جوجل، مثالي للمهام التي تتطلب توازناً بين الأداء والسرعة.',
  },
};

type ModelID = keyof typeof MODELS;
type AgentMode = 'chat' | 'image' | 'audio' | 'file';

const AGENT_MODELS: ModelID[] = ['gemini-flash', 'llama-3.3', 'qwen-3.5'];


// --- STATE MANAGEMENT ---
interface AppState {
  currentPage: string;
  selectedModel: ModelID | null;
  selectedAgentModel: ModelID;
  chatMessages: { role: 'user' | 'ai'; content: string }[];
  isLoading: boolean;
  error: string | null;
  attachedFile: { data: string; mimeType: string; name: string } | null;
  agentMode: AgentMode;
}

const state: AppState = {
  currentPage: 'home',
  selectedModel: null,
  selectedAgentModel: 'gemini-flash',
  chatMessages: [],
  isLoading: false,
  error: null,
  attachedFile: null,
  agentMode: 'chat',
};

// --- DOM ELEMENTS ---
const appContainer = document.getElementById('app-container')!;
const menuToggle = document.getElementById('menu-toggle')!;
const sideNav = document.getElementById('side-nav')!;
const closeNav = document.getElementById('close-nav')!;
const navOverlay = document.getElementById('nav-overlay')!;
const navLinks = document.querySelectorAll('.nav-link');

// --- API CLIENTS ---
let geminiAI: GoogleGenAI;
try {
  geminiAI = new GoogleGenAI({ apiKey: process.env.API_KEY! });
} catch (e) {
  console.error("Failed to initialize GoogleGenAI. Is API_KEY set?", e);
}

const OPENROUTER_API_KEY = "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";


// --- ROUTING ---
function navigateTo(page: string, modelId: ModelID | null = null) {
  state.currentPage = page;
  state.selectedModel = modelId;
  window.location.hash = page + (modelId ? `/${modelId}` : '');
  renderApp();
  updateActiveNavLink();
}

function handleHashChange() {
  const hash = window.location.hash.slice(1);
  const [page, modelId] = hash.split('/');
  
  state.currentPage = page || 'home';
  state.selectedModel = (modelId as ModelID) || null;
  state.chatMessages = [];
  state.error = null;
  state.isLoading = false;
  state.attachedFile = null;
  state.agentMode = 'chat';
  renderApp();
  updateActiveNavLink();
}

function updateActiveNavLink() {
  const currentPage = state.currentPage.split('/')[0];
  navLinks.forEach(link => {
    if (link.getAttribute('href') === `#${currentPage}`) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

// --- RENDERING ---
function renderApp() {
  appContainer.innerHTML = '';
  state.error = null;

  switch (state.currentPage) {
    case 'home':
      appContainer.appendChild(renderHomePage());
      break;
    case 'services':
      appContainer.appendChild(renderServicesPage());
      break;
    case 'agent':
        appContainer.appendChild(renderAgentPage());
        break;
    case 'chat':
      if (state.selectedModel && MODELS[state.selectedModel]) {
        appContainer.appendChild(renderChatPage(state.selectedModel));
      } else {
        navigateTo('services'); // Fallback
      }
      break;
    case 'stats':
      appContainer.appendChild(renderStatsPage());
      break;
    default:
      appContainer.appendChild(renderHomePage());
  }
}

function renderHomePage(): HTMLElement {
  const page = document.createElement('div');
  page.className = 'page';
  page.innerHTML = `
    <h2 class="page-title">مرحباً بك في NILBORN.AI</h2>
    <div class="card">
      <h3>عن المطور</h3>
      <p>تم تطوير هذه المنصة بواسطة <strong>يونس</strong>، مطور مواقع متخصص في بناء تطبيقات ويب حديثة وتفاعلية باستخدام أحدث التقنيات.</p>
    </div>
    <h2 class="page-title" style="margin-top: 2rem;">آخر الأخبار</h2>
    <div class="card">
      <h3>واجهة جديدة ومحسّنة لـ Agent AI!</h3>
      <p>تم تحديث واجهة الوكيل الذكي بالكامل! بدلاً من الأزرار المتعددة، توجد الآن قائمة منسدلة سهلة الاستخدام لاختيار مهمتك: دردشة، إنشاء صورة، إنشاء صوت، أو إرفاق ملف. تجربة أكثر سلاسة وذكاءً.</p>
    </div>
     <div class="card">
        <h3>قريباً: إنشاء الصوت في Agent AI!</h3>
        <p>نحن نعمل على إضافة قدرات إنشاء الصوت إلى وكيلنا الذكي. استعد لتحويل النص إلى كلام ومقاطع صوتية فريدة قريباً!</p>
    </div>
    <div class="card">
      <h3>توسعة هائلة في النماذج!</h3>
      <p>يسعدنا الإعلان عن إضافة مجموعة واسعة من النماذج الجديدة والقوية، بما في ذلك Qwen, Llama 3.3, و Gemma 3. استكشف قدراتهم الآن!</p>
    </div>
  `;
  return page;
}

function renderServicesPage(): HTMLElement {
    const page = document.createElement('div');
    page.className = 'page';
    page.innerHTML = `<h2 class="page-title">اختر نموذجاً لبدء الدردشة</h2>`;

    const modelList = document.createElement('div');
    modelList.className = 'model-list';

    Object.values(MODELS).forEach(model => {
        const modelItem = document.createElement('div');
        modelItem.className = 'model-list-item';
        modelItem.innerHTML = `
            <div class="model-info">
                 <div class="model-title-status">
                    <h4>${model.name}</h4>
                    <span class="model-status"><span class="status-dot"></span>متوفر</span>
                </div>
                <p>${model.description}</p>
            </div>
            <button class="chat-now-btn">ابدأ الدردشة <i class="fas fa-arrow-left"></i></button>
        `;
        modelItem.addEventListener('click', () => {
            navigateTo('chat', model.id as ModelID);
        });
        modelList.appendChild(modelItem);
    });

    page.appendChild(modelList);
    return page;
}

function renderStatsPage(): HTMLElement {
  const page = document.createElement('div');
  page.className = 'page';
  page.innerHTML = `
    <h2 class="page-title">إحصاءات الاستخدام</h2>
    <div class="card">
      <h3>عدد مرات استخدام النماذج</h3>
      <div class="stats-container" id="stats-container">
        <!-- Stats will be rendered here by JS -->
      </div>
    </div>
  `;
  
  const statsContainer = page.querySelector('#stats-container')!;
  const usage = getModelUsage();
  const totalUsage = Object.values(usage).reduce((sum, count) => sum + (count || 0), 0);

  if (totalUsage === 0) {
    statsContainer.innerHTML = '<p>لم يتم استخدام أي نموذج بعد.</p>';
  } else {
    for (const [modelId, count] of Object.entries(usage)) {
      if (MODELS[modelId as ModelID]) {
        const percentage = totalUsage > 0 ? (((count || 0) / totalUsage) * 100).toFixed(1) : 0;
        const statItem = document.createElement('div');
        statItem.className = 'stat-item';
        statItem.innerHTML = `
          <div class="stat-label">${MODELS[modelId as ModelID].name}</div>
          <div class="stat-bar-container">
            <div class="stat-bar" style="width: ${percentage}%;">${count} استخدام</div>
          </div>
        `;
        statsContainer.appendChild(statItem);
      }
    }
  }

  return page;
}

function renderChatPage(modelId: ModelID): HTMLElement {
  const model = MODELS[modelId];
  const page = document.createElement('div');
  page.className = 'page chat-page';

  page.innerHTML = `
    <div class="chat-header">
      <button id="back-to-services" class="back-btn"><i class="fas fa-arrow-right"></i></button>
      <h2>الدردشة مع ${model.name}</h2>
    </div>
    <div class="chat-messages" id="chat-messages"></div>
    <div class="chat-input-area">
      <form class="chat-input-form" id="chat-form">
        <input type="text" id="chat-input" placeholder="اكتب رسالتك هنا..." autocomplete="off" required>
        <button type="submit" id="send-button" aria-label="Send message">
          <i class="fas fa-paper-plane"></i>
        </button>
      </form>
    </div>
  `;
  
  page.querySelector('#back-to-services')?.addEventListener('click', () => navigateTo('services'));
  
  const chatMessagesContainer = page.querySelector('#chat-messages')! as HTMLElement;
  renderMessages(chatMessagesContainer);

  page.querySelector('#chat-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = page.querySelector('#chat-input') as HTMLInputElement;
    const message = input.value.trim();
    if (message && !state.isLoading) {
      input.value = '';
      await handleSendMessage(message, chatMessagesContainer);
    }
  });

  return page;
}

function renderAgentPage(): HTMLElement {
    const page = document.createElement('div');
    page.className = 'page chat-page';

    const modelOptions = AGENT_MODELS.map(id => `<option value="${id}" ${state.selectedAgentModel === id ? 'selected' : ''}>${MODELS[id].name}</option>`).join('');

    page.innerHTML = `
      <div class="chat-header">
        <h2 style="gap: 0.5rem; display: flex; align-items: center;"><i class="fas fa-robot"></i> Agent AI</h2>
        <select id="agent-model-selector" class="agent-model-selector">${modelOptions}</select>
      </div>
      <div class="chat-messages" id="chat-messages"></div>
      <div class="chat-input-area">
        <div id="file-preview-container" class="file-preview-container" style="display: none;"></div>
        <form class="chat-input-form" id="chat-form">
          <input type="file" id="file-input" style="display: none;" accept="image/*">
          <select id="agent-mode-selector" class="agent-mode-selector">
            <option value="chat">دردشة نصية</option>
            <option value="image">إنشاء صورة</option>
            <option value="audio">إنشاء صوت</option>
            <option value="file">إرفاق ملف</option>
          </select>
          <input type="text" id="chat-input" placeholder="اسأل الوكيل أي شيء..." autocomplete="off" required>
          <button type="submit" id="send-button" aria-label="Send message">
            <i class="fas fa-paper-plane"></i>
          </button>
        </form>
      </div>
    `;

    const chatMessagesContainer = page.querySelector('#chat-messages')! as HTMLElement;
    const chatInput = page.querySelector('#chat-input') as HTMLInputElement;
    const fileInput = page.querySelector('#file-input') as HTMLInputElement;
    const modeSelector = page.querySelector('#agent-mode-selector') as HTMLSelectElement;

    renderMessages(chatMessagesContainer);

    const renderFilePreview = () => {
        const previewContainer = page.querySelector('#file-preview-container')! as HTMLElement;
        if (state.attachedFile) {
            previewContainer.innerHTML = `
                <span>الملف المرفق: ${state.attachedFile.name}</span>
                <button id="remove-file-btn">&times;</button>
            `;
            previewContainer.style.display = 'flex';
            page.querySelector('#remove-file-btn')?.addEventListener('click', () => {
                state.attachedFile = null;
                fileInput.value = '';
                previewContainer.style.display = 'none';
            });
        } else {
            previewContainer.style.display = 'none';
        }
    };

    const updatePlaceholder = () => {
        switch(state.agentMode) {
            case 'image':
                chatInput.placeholder = 'صف الصورة التي تريد إنشاءها...';
                break;
            case 'audio':
                chatInput.placeholder = 'صف الصوت الذي تريد إنشاءه...';
                break;
            default:
                chatInput.placeholder = 'اسأل الوكيل أي شيء...';
                break;
        }
    };
    
    modeSelector.addEventListener('change', () => {
        const selectedMode = modeSelector.value as AgentMode;
        state.agentMode = selectedMode;

        if (selectedMode === 'file') {
            fileInput.click();
            // Reset selector back to chat after triggering file picker
            modeSelector.value = 'chat';
            state.agentMode = 'chat';
        }
        updatePlaceholder();
    });

    page.querySelector('#agent-model-selector')?.addEventListener('change', (e) => {
        state.selectedAgentModel = (e.target as HTMLSelectElement).value as ModelID;
    });

    fileInput.addEventListener('change', () => {
        const file = fileInput.files?.[0];
        if (file) {
            if (state.selectedAgentModel !== 'gemini-flash') {
                alert('إرسال الملفات متاح فقط مع نموذج Gemini Flash حالياً.');
                fileInput.value = '';
                return;
            }
            const reader = new FileReader();
            reader.onload = (e) => {
                state.attachedFile = {
                    data: e.target?.result as string,
                    mimeType: file.type,
                    name: file.name
                };
                renderFilePreview();
            };
            reader.readAsDataURL(file);
        }
    });

    page.querySelector('#chat-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const message = chatInput.value.trim();
      if ((message || state.attachedFile) && !state.isLoading) {
        chatInput.value = '';
        const modeBeforeSending = state.agentMode;
        await handleSendAgentMessage(message, modeBeforeSending, chatMessagesContainer);
        
        // Reset mode after submission
        state.agentMode = 'chat';
        modeSelector.value = 'chat';
        updatePlaceholder();
        renderFilePreview();
      }
    });
    
    updatePlaceholder();
    return page;
}

function renderMessages(container: HTMLElement) {
    container.innerHTML = '';
    if (state.chatMessages.length === 0 && (state.currentPage === 'agent' || state.currentPage === 'chat')) {
        const welcomeMessage = state.currentPage === 'agent' 
            ? 'أهلاً بك في Agent AI! استخدم القائمة المنسدلة لاختيار مهمتك: دردشة، إنشاء صورة، إنشاء صوت، أو إرفاق ملف.'
            : 'يمكنك بدء المحادثة الآن.';
        addMessageToUI('ai', welcomeMessage, container);
    }
    state.chatMessages.forEach(msg => {
        addMessageToUI(msg.role, msg.content, container);
    });

    if (state.isLoading) {
        addMessageToUI('ai', 'loading', container);
    }

    if (state.error) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = state.error;
        container.appendChild(errorDiv);
    }
    
    container.scrollTop = container.scrollHeight;
}

function addMessageToUI(role: 'user' | 'ai', content: string, container: HTMLElement) {
    const messageWrapper = document.createElement('div');
    messageWrapper.className = `message ${role}`;
    
    const avatar = role === 'user' ? 'fa-user' : 'fa-robot';
    
    let bubbleContent: string;
    if (content === 'loading') {
        bubbleContent = `<div class="loading-indicator"><span></span><span></span><span></span></div>`;
    } else {
        if (content.includes('<img') || content.includes('<div class="audio-placeholder"')) {
             bubbleContent = content;
        } else {
            const tempDiv = document.createElement('div');
            tempDiv.textContent = content;
            bubbleContent = tempDiv.innerHTML.replace(/\n/g, '<br>');
        }
    }
    
    messageWrapper.innerHTML = `
      <div class="avatar"><i class="fas ${avatar}"></i></div>
      <div class="message-bubble">${bubbleContent}</div>
    `;
    container.appendChild(messageWrapper);
    container.scrollTop = container.scrollHeight;
}

// --- API & CHAT LOGIC ---
async function handleSendMessage(message: string, container: HTMLElement) {
  state.chatMessages.push({ role: 'user', content: message });
  state.isLoading = true;
  state.error = null;
  renderMessages(container);

  try {
    if (!state.selectedModel) throw new Error("No model selected.");
    
    const model = MODELS[state.selectedModel];
    let responseText: string;
    
    if (model.provider === 'Google') {
      responseText = await callGemini(message);
    } else if (model.provider === 'OpenRouter') {
      responseText = await callOpenRouter(message, model.modelIdForApi);
    } else {
      throw new Error(`Unsupported provider: ${model.provider}`);
    }

    state.chatMessages.push({ role: 'ai', content: responseText });
    incrementModelUsage(state.selectedModel);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "حدث خطأ غير متوقع.";
    state.error = errorMessage;
    console.error(error);
  } finally {
    state.isLoading = false;
    renderMessages(container);
  }
}

async function handleSendAgentMessage(message: string, mode: AgentMode, container: HTMLElement) {
    const userMessageContent = state.attachedFile
        ? `<img src="${state.attachedFile.data}" class="message-image-preview" alt="Attached Image"><br>${message}`
        : message;
    state.chatMessages.push({ role: 'user', content: userMessageContent });
    
    const fileToSend = state.attachedFile;
    state.attachedFile = null;
    state.isLoading = true;
    state.error = null;
    renderMessages(container);
    
    try {
        const model = MODELS[state.selectedAgentModel];
        let responseContent: string;

        switch (mode) {
            case 'image':
                if (!message) throw new Error("يرجى وصف الصورة التي تريد إنشاءها.");
                responseContent = await callImageGeneration(message);
                break;
            case 'audio':
                if (!message) throw new Error("يرجى وصف الصوت الذي تريد إنشاءه.");
                responseContent = await callAudioGeneration(message);
                break;
            case 'chat':
            case 'file': // File attachment falls under chat logic
                if (fileToSend) {
                    if (state.selectedAgentModel !== 'gemini-flash') {
                         throw new Error('إرسال الملفات متاح فقط مع نموذج Gemini Flash حالياً.');
                    }
                    responseContent = await callGeminiWithImage(message, fileToSend);
                } else {
                    if (model.provider === 'Google') {
                        responseContent = await callGemini(message);
                    } else {
                        responseContent = await callOpenRouter(message, model.modelIdForApi);
                    }
                }
                break;
            default:
                throw new Error("وضع غير معروف.");
        }

        state.chatMessages.push({ role: 'ai', content: responseContent });
        incrementModelUsage(state.selectedAgentModel);
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "حدث خطأ غير متوقع.";
        state.error = errorMessage;
        console.error(error);
    } finally {
        state.isLoading = false;
        renderMessages(container);
    }
}

async function callAudioGeneration(prompt: string): Promise<string> {
    // Placeholder function until a real text-to-speech API is integrated
    return new Promise(resolve => {
        setTimeout(() => {
            resolve(`<div class="audio-placeholder">
                <strong>ميزة إنشاء الصوت قيد التطوير!</strong>
                <p>سيتم قريباً تفعيل القدرة على إنشاء مقاطع صوتية من النص. طلبك لإنشاء صوت بخصوص: "<em>${prompt}</em>" تم تسجيله.</p>
            </div>`);
        }, 1000); // Simulate API call delay
    });
}

async function callImageGeneration(prompt: string): Promise<string> {
    if (!geminiAI) throw new Error("لم يتم تهيئة Gemini AI.");
    
    const response = await geminiAI.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: prompt,
        config: { numberOfImages: 1 },
    });
    
    if (response.generatedImages && response.generatedImages.length > 0) {
        const base64Image = response.generatedImages[0].image.imageBytes;
        return `<img src="data:image/png;base64,${base64Image}" alt="${prompt}" class="generated-image">`;
    } else {
        throw new Error("لم يتمكن النموذج من إنشاء الصورة.");
    }
}

async function callGeminiWithImage(prompt: string, file: { data: string; mimeType: string }): Promise<string> {
    if (!geminiAI) throw new Error("لم يتم تهيئة Gemini AI.");

    const imagePart = {
        inlineData: {
            data: file.data.split(',')[1], // Remove the data URL prefix
            mimeType: file.mimeType,
        },
    };

    const response = await geminiAI.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [{ text: prompt }, imagePart] },
    });
    return response.text;
}


async function callGemini(prompt: string): Promise<string> {
  if (!geminiAI) {
    throw new Error("لم يتم تهيئة Gemini AI. يرجى التحقق من مفتاح الواجهة البرمجية.");
  }
  const response = await geminiAI.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
  });
  return response.text;
}

async function callOpenRouter(prompt: string, modelId: string): Promise<string> {
  if (!OPENROUTER_API_KEY) {
    throw new Error("مفتاح واجهة برمجة تطبيقات OpenRouter غير مهيأ.");
  }
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      "model": modelId,
      "messages": [
        { "role": "user", "content": prompt }
      ]
    })
  });

  if (!response.ok) {
    if (response.status === 429) {
        throw new Error("تم تجاوز الحد الأقصى للطلبات (خطأ 429). النماذج المجانية لها حدود استخدام. يرجى المحاولة مرة أخرى بعد قليل أو اختيار نموذج آخر.");
    }
    const errorData = await response.json();
    throw new Error(`خطأ من OpenRouter (${response.status}): ${errorData.error?.message || 'حدث خطأ غير معروف'}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

// --- STATS LOGIC ---
function incrementModelUsage(modelId: ModelID) {
  try {
    const usage = getModelUsage();
    usage[modelId] = ((usage[modelId] || 0) + 1) as number;
    localStorage.setItem('modelUsage', JSON.stringify(usage));
  } catch (e) {
    console.error("Could not write to localStorage:", e);
  }
}

function getModelUsage(): Partial<Record<ModelID, number>> {
  try {
    const usage = localStorage.getItem('modelUsage');
    return usage ? JSON.parse(usage) : {};
  } catch (e) {
    console.error("Could not read from localStorage:", e);
    return {};
  }
}


// --- INITIALIZATION ---
function init() {
  // Navigation events
  menuToggle.addEventListener('click', () => {
    sideNav.classList.add('open');
    navOverlay.classList.add('show');
  });

  closeNav.addEventListener('click', () => {
    sideNav.classList.remove('open');
    navOverlay.classList.remove('show');
  });
  
  navOverlay.addEventListener('click', () => {
    sideNav.classList.remove('open');
    navOverlay.classList.remove('show');
  });

  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetPage = (e.currentTarget as HTMLAnchorElement).getAttribute('href')!.slice(1);
      navigateTo(targetPage);
      sideNav.classList.remove('open');
      navOverlay.classList.remove('show');
    });
  });

  window.addEventListener('hashchange', handleHashChange);
  
  // Initial load
  handleHashChange();
}

init();