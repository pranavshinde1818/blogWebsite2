/* ===================================
   Blog Website — script.js
   =================================== */

// ---------- API Helpers ----------
const API_URL = '/api';

/** Retrieve all blogs from API */
async function fetchBlogs() {
  try {
    const res = await fetch(`${API_URL}/blogs`);
    return await res.json();
  } catch (err) {
    console.error('Failed to fetch blogs', err);
    return [];
  }
}

/** Fetch a single blog by ID */
async function fetchBlogById(id) {
  try {
    const res = await fetch(`${API_URL}/blogs/${id}`);
    if (!res.ok) throw new Error('Not found');
    return await res.json();
  } catch (err) {
    console.error('Failed to fetch blog', err);
    return null;
  }
}

/** Create a new blog */
async function createBlog(blogData) {
  try {
    const res = await fetch(`${API_URL}/blogs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(blogData)
    });
    return await res.json();
  } catch (err) {
    console.error('Failed to create blog', err);
    throw err;
  }
}

/** Generate blog content with AI */
async function generateAIBlog(topic) {
  try {
    const res = await fetch(`${API_URL}/generate-blog`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic })
    });
    if (!res.ok) throw new Error('Failed to generate');
    return await res.json();
  } catch (err) {
    console.error(err);
    throw err;
  }
}

/** Summarize blog content with AI */
async function summarizeAIBlog(content) {
  try {
    const res = await fetch(`${API_URL}/summarize-blog`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content })
    });
    if (!res.ok) throw new Error('Failed to summarize');
    return await res.json();
  } catch (err) {
    console.error(err);
    throw err;
  }
}

// ---------- Helpers ----------

/** Format date string to readable format */
function formatDate(dateStr) {
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(dateStr).toLocaleDateString('en-US', options);
}

/** Get initials from a name */
function getInitials(name) {
  if (!name) return 'AI';
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

/** Show a toast notification */
function showToast(message) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

// ---------- Navbar scroll shadow & mobile toggle ----------
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  const toggle = document.querySelector('.navbar__toggle');
  const links = document.querySelector('.navbar__links');

  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 10);
    });
  }

  if (toggle && links) {
    toggle.addEventListener('click', () => {
      links.classList.toggle('open');
      const isOpen = links.classList.contains('open');
      toggle.setAttribute('aria-expanded', isOpen);
    });

    // Close menu when a link is clicked
    links.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => links.classList.remove('open'));
    });
  }
}

// ===================================
//  HOME PAGE — Blog Cards
// ===================================
async function initHomePage() {
  const grid = document.getElementById('blog-grid');
  const searchInput = document.getElementById('search-input');
  if (!grid) return; // not on home page

  grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center;">Loading blogs...</p>';
  let blogs = await fetchBlogs();
  renderCards(blogs, grid);

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      const query = searchInput.value.toLowerCase().trim();
      const filtered = blogs.filter(
        (b) =>
          b.title.toLowerCase().includes(query) ||
          b.description.toLowerCase().includes(query) ||
          b.author.toLowerCase().includes(query) ||
          b.category.toLowerCase().includes(query)
      );
      renderCards(filtered, grid);
    });
  }
}

function renderCards(blogs, container) {
  if (!blogs || blogs.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="grid-column: 1/-1;">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m6.75 12H9.75m5.25 3H9.75M7.5 15h.008v.008H7.5V15zm0 3h.008v.008H7.5V18zM4.5 19.5h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15A2.25 2.25 0 002.25 6.75v10.5A2.25 2.25 0 004.5 19.5z"/>
        </svg>
        <p>No blog posts found.</p>
      </div>`;
    return;
  }

  container.innerHTML = blogs
    .map(
      (blog) => `
    <article class="blog-card" id="blog-card-${blog.id}">
      <img
        class="blog-card__img"
        src="${blog.image}"
        alt="${blog.title}"
        loading="lazy"
        onerror="this.src='https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=640&q=80'"
      />
      <div class="blog-card__body">
        <span class="blog-card__category">${blog.category}</span>
        <h3 class="blog-card__title">${blog.title}</h3>
        <p class="blog-card__desc">${blog.description}</p>
        <div class="blog-card__footer">
          <div class="blog-card__author">
            <div class="blog-card__avatar">${getInitials(blog.author)}</div>
            <div>
              <div class="blog-card__author-name">${blog.author}</div>
              <div class="blog-card__date">${formatDate(blog.date)}</div>
            </div>
          </div>
          <a href="reader.html?id=${blog.id}" class="blog-card__read-btn">Read →</a>
        </div>
      </div>
    </article>`
    )
    .join('');
}

// ===================================
//  READER PAGE
// ===================================
async function initReaderPage() {
  const readerSection = document.getElementById('reader-content');
  if (!readerSection) return;

  const params = new URLSearchParams(window.location.search);

  if (!params.has('id')) {
    window.location.href = 'index.html';
    return;
  }

  const blogId = parseInt(params.get('id'), 10);

  if (isNaN(blogId)) {
    readerSection.innerHTML = '<div class="reader__not-found"><h2>Invalid ID</h2><p>Please check the URL.</p><a href="index.html" class="btn btn--primary">← Back to Home</a></div>';
    return;
  }

  readerSection.innerHTML = '<p>Loading blog post...</p>';
  const blog = await fetchBlogById(blogId);

  if (!blog) {
    readerSection.innerHTML = `
      <div class="reader__not-found">
        <h2>Post not found</h2>
        <p>The blog post you're looking for doesn't exist or has been removed.</p>
        <a href="index.html" class="btn btn--primary">← Back to Home</a>
      </div>`;
    return;
  }

  // Update page title
  document.title = `${blog.title} — Writerly`;

  readerSection.innerHTML = `
    <a href="index.html" class="reader__back">
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5"/></svg>
      Back to Home
    </a>
    <span class="reader__category">${blog.category}</span>
    <h1 class="reader__title">${blog.title}</h1>
    
    <div style="margin: 1rem 0; padding: 1rem; border-radius: 8px; background: #f8fafc; border: 1px solid #e2e8f0;">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.5rem;">
        <h3 style="margin: 0; display: flex; align-items: center; gap: 0.5rem;">
          ✨ AI Summary
        </h3>
        <button id="summarize-btn" class="btn btn--primary btn--sm" style="padding: 0.5rem 1rem; font-size: 0.875rem;">Generate Summary</button>
      </div>
      <div id="ai-summary-content" style="display: none; padding-top: 10px; border-top: 1px solid #e2e8f0; margin-top: 10px;">
        <p id="ai-summary-loading" style="color: #64748b; font-size: 0.9rem;">Summarizing...</p>
        <div id="ai-summary-result" style="display: none; font-size: 0.95rem; line-height: 1.6;"></div>
      </div>
    </div>

    <div class="reader__meta">
      <div class="reader__author">
        <div class="reader__author-avatar">${getInitials(blog.author)}</div>
        <span class="reader__author-name">${blog.author}</span>
      </div>
      <span class="reader__date">${formatDate(blog.date)}</span>
    </div>
    <img
      class="reader__cover"
      src="${blog.image}"
      alt="${blog.title}"
      onerror="this.style.display='none'"
    />
    <div class="reader__content">${blog.content}</div>
  `;

  // Attach Summarize Logic
  const summarizeBtn = document.getElementById('summarize-btn');
  const summaryContent = document.getElementById('ai-summary-content');
  const summaryLoading = document.getElementById('ai-summary-loading');
  const summaryResult = document.getElementById('ai-summary-result');

  summarizeBtn.addEventListener('click', async () => {
    summarizeBtn.disabled = true;
    summaryContent.style.display = 'block';
    summaryLoading.style.display = 'block';
    summaryResult.style.display = 'none';

    try {
      // Strip HTML tags roughly for summary to save tokens, though Gemini handles HTML fine
      const plainContent = blog.content.replace(/<[^>]*>?/gm, ' ');
      const res = await summarizeAIBlog(plainContent);
      summaryResult.innerHTML = res.summary;
      summaryLoading.style.display = 'none';
      summaryResult.style.display = 'block';
    } catch (err) {
      summaryLoading.textContent = 'Failed to generate summary.';
      summarizeBtn.disabled = false;
    }
  });
}

// ===================================
//  WRITER PAGE
// ===================================
function initWriterPage() {
  const form = document.getElementById('writer-form');
  const aiGenerateBtn = document.getElementById('ai-generate-btn');
  if (!form) return;

  // AI Generation
  if (aiGenerateBtn) {
    aiGenerateBtn.addEventListener('click', async () => {
      const topicInput = document.getElementById('ai-topic-input');
      const loadingText = document.getElementById('ai-loading-text');

      const topic = topicInput.value.trim();
      if (!topic) {
        showToast('Please enter a topic to generate a blog.');
        return;
      }

      aiGenerateBtn.disabled = true;
      loadingText.style.display = 'block';

      try {
        const generated = await generateAIBlog(topic);

        document.getElementById('blog-title').value = generated.title;
        document.getElementById('blog-author').value = 'AI Assistant';
        // Auto pick category
        document.getElementById('blog-category').value = 'Other';

        // Set AI-fetched cover image
        if (generated.image) {
          const imageInput = document.getElementById('blog-image');
          if (imageInput) imageInput.value = generated.image;
        }

        let contentToSet = generated.content;

        // Convert plain text to paragraphs if the AI failed to give HTML
        if (!contentToSet.includes('<p>')) {
          contentToSet = contentToSet.split('\n').filter(p => p.trim()).map(p => `<p>${p}</p>`).join('');
        }

        document.getElementById('blog-content').value = contentToSet;
        showToast('Blog successfully generated by AI!');
      } catch (err) {
        showToast('Error generating AI blog.');
      } finally {
        aiGenerateBtn.disabled = false;
        loadingText.style.display = 'none';
      }
    });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Gather values
    const title = document.getElementById('blog-title').value.trim();
    const author = document.getElementById('blog-author').value.trim();
    const category = document.getElementById('blog-category').value;
    const content = document.getElementById('blog-content').value.trim();

    // Validate
    let isValid = true;
    isValid = validateField('blog-title', title, 'Title is required') && isValid;
    isValid = validateField('blog-author', author, 'Author name is required') && isValid;
    isValid = validateField('blog-category', category, 'Please select a category') && isValid;
    isValid = validateField('blog-content', content, 'Content is required (min 20 characters)', 20) && isValid;

    if (!isValid) return;

    // Build blog object
    const submitBtn = document.getElementById('publish-btn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Publishing...';

    // check if it's raw text or HTML (primitive check)
    let formattedContent = content;
    if (!formattedContent.includes('<p>') && !formattedContent.includes('<h')) {
      formattedContent = content
        .split('\n')
        .filter((p) => p.trim())
        .map((p) => `<p>${p}</p>`)
        .join('');
    }

    const customImage = document.getElementById('blog-image').value.trim();

    const newBlog = {
      title,
      author,
      category,
      description: content.replace(/<[^>]*>?/gm, '').substring(0, 140) + '...',
      image: customImage || getCategoryImage(category),
      content: formattedContent
    };

    try {
      await createBlog(newBlog);
      form.reset();
      showToast('Blog published successfully!');
      setTimeout(() => (window.location.href = 'index.html'), 1200);
    } catch (err) {
      showToast('Error publishing blog. Please try again.');
      submitBtn.disabled = false;
      submitBtn.innerHTML = 'Publish Post';
    }
  });

  // Insert Image button
  const insertImageBtn = document.getElementById('insert-image-btn');
  if (insertImageBtn) {
    insertImageBtn.addEventListener('click', () => {
      const imageUrl = prompt('Enter image URL:');
      if (!imageUrl || !imageUrl.trim()) return;
      const textarea = document.getElementById('blog-content');
      const imgTag = `\n<img src="${imageUrl.trim()}" alt="Image" style="max-width:100%;border-radius:8px;margin:1rem 0;" />\n`;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      textarea.value = textarea.value.substring(0, start) + imgTag + textarea.value.substring(end);
      textarea.selectionStart = textarea.selectionEnd = start + imgTag.length;
      textarea.focus();
    });
  }

  // Reset button
  const resetBtn = document.getElementById('reset-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      form.reset();
      document.querySelectorAll('.form-error').forEach((el) => el.classList.remove('visible'));
      document.querySelectorAll('.form-input, .form-select, .form-textarea').forEach((el) => el.classList.remove('error'));
    });
  }
}

function validateField(id, value, message, minLength = 1) {
  const input = document.getElementById(id);
  const errorEl = document.getElementById(id + '-error');
  if (!value || value.length < minLength) {
    input.classList.add('error');
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.classList.add('visible');
    }
    return false;
  }
  input.classList.remove('error');
  if (errorEl) errorEl.classList.remove('visible');
  return true;
}

/** Pick a cover image based on category using loremflickr for relevant results */
function getCategoryImage(category) {
  const keywordMap = {
    'Web Development': 'web,development,coding',
    'Design':          'design,creative,ui',
    'CSS':             'css,styling,frontend',
    'JavaScript':      'javascript,programming,code',
    'Accessibility':   'accessibility,inclusive,technology',
    'Tools':           'tools,productivity,software',
    'Other':           'blog,writing,ideas'
  };
  const keywords = keywordMap[category] || keywordMap['Other'];
  // Seed from category name for consistent image per category
  const seed = category.split('').reduce((a, c) => a + c.charCodeAt(0), 0) % 9000 + 1000;
  return `https://loremflickr.com/1280/720/${keywords}?lock=${seed}`;
}

// ---------- Init ----------
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initHomePage();
  initReaderPage();
  initWriterPage();
});
