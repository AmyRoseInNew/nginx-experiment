 // 如果您的 json-server 端口不是 3000，请在此处修改端口号
    const API_URL = '/books';

    // 获取 DOM 节点
    const bookForm = document.getElementById('bookForm');
    const bookIdInput = document.getElementById('bookId');
    const titleInput = document.getElementById('title');
    const authorInput = document.getElementById('author');
    const typeInput = document.getElementById('type');
    const countryInput = document.getElementById('country');
    const summaryInput = document.getElementById('summary');
    
    const formTitle = document.getElementById('formTitle');
    const submitBtn = document.getElementById('submitBtn');
    const cancelBtn = document.getElementById('cancelBtn');
    const bookGrid = document.getElementById('bookGrid');

    // 页面加载完成后拉取书籍
    document.addEventListener('DOMContentLoaded', fetchBooks);

    // 1. 【查】获取书籍列表
    async function fetchBooks() {
        try {
            const response = await fetch(API_URL);
            if (!response.ok) throw new Error('网络请求错误');
            const books = await response.json();
            renderBooks(books);
        } catch (error) {
            console.error('获取书籍失败:', error);
            bookGrid.innerHTML = `<div class="empty-tip">获取数据失败，请确保本地 json-server 已启动！<br>状态提示: ${error.message}</div>`;
        }
    }

    // 2. 将数据渲染为粉蓝相间的卡片
    function renderBooks(books) {
        bookGrid.innerHTML = '';
        if (books.length === 0) {
            bookGrid.innerHTML = '<div class="empty-tip">书橱里空空如也，快去添加第一本书吧~</div>';
            return;
        }

        books.forEach(book => {
            const card = document.createElement('div');
            card.className = 'book-card';
            
            // 【核心修复】：强行将任何新旧 ID 统一规范化为安全的字符串，防止类型错位导致点击失效
            const secureId = String(book.id);
            
            card.innerHTML = `
                <div>
                    <div class="book-title">${escapeHtml(book.title)}</div>
                    ${book.type ? `<span class="book-type">${escapeHtml(book.type)}</span>` : ''}
                    <div class="book-meta"><strong>作者：</strong>${escapeHtml(book.author)}</div>
                    <div class="book-meta"><strong>地区：</strong>${escapeHtml(book.country || '未知')}</div>
                    <p class="book-summary">${escapeHtml(book.summary || '暂无简介')}</p>
                </div>
                <div class="card-actions">
                    <!-- 【核心修复】：传参强制加上单引号括起来，确保新生成的 DOM 能正确识别为字符串参数 -->
                    <button class="btn-edit" onclick="editBook('${secureId}')">修改</button>
                    <button class="btn-danger" onclick="deleteBook('${secureId}')">删除</button>
                </div>
            `;
            bookGrid.appendChild(card);
        });
    }

    // 3. 【增 & 改】表单统一提交处理
    bookForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const id = bookIdInput.value;
        const bookData = {
            title: titleInput.value,
            author: authorInput.value,
            type: typeInput.value,
            country: countryInput.value,
            summary: summaryInput.value
        };

        try {
            if (id) {
                // 有 ID 执行 PUT 修改
                const response = await fetch(`${API_URL}/${String(id)}`, {
                    method: 'PUT',
                    credentials: 'include',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(bookData)
                });
                if (!response.ok) throw new Error('修改书籍失败或没有权限');
            } else {
                // 没 ID 执行 POST 新增
                const response = await fetch(API_URL, {
                    method: 'POST',
                    credentials: 'include',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(bookData)
                });
                if (!response.ok) throw new Error('添加书籍失败或没有权限');
            }

            resetForm();
            // 【重要逻辑】：重新从服务器刷新最新生成的带有规范化 ID 的 DOM 树
            await fetchBooks();
        } catch (error) {
            alert(error.message);
        }
    });

    // 4. 【删】删除书籍逻辑
    async function deleteBook(id) {
        if (!confirm('确定要删除这本书吗？')) return;

        try {
            const response = await fetch(`${API_URL}/${String(id)}`, {
                method: 'DELETE',
                credentials: 'include',
            });
            if (!response.ok) throw new Error('删除书籍失败或没有权限');
            
            if (bookIdInput.value == id) resetForm(); 
            await fetchBooks();
        } catch (error) {
            alert(error.message);
        }
    }

    // 5. 【点改回显】进入修改编辑状态
    async function editBook(id) {
        try {
            const response = await fetch(`${API_URL}/${String(id)}`);
            if (!response.ok) throw new Error('获取书籍详情失败');
            const book = await response.json();

            // 数据回填到表单中
            bookIdInput.value = book.id;
            titleInput.value = book.title;
            authorInput.value = book.author;
            typeInput.value = book.type || '';
            countryInput.value = book.country || '';
            summaryInput.value = book.summary || '';

            // 样式界面切换
            formTitle.innerText = '修改书籍信息';
            submitBtn.innerText = '保存修改';
            cancelBtn.style.display = 'inline-block';
            
            window.scrollTo({ top: 0, behavior: 'smooth' }); 
        } catch (error) {
            alert(error.message);
        }
    }

    // 6. 表单重置与安全防护
    cancelBtn.addEventListener('click', resetForm);

    function resetForm() {
        bookForm.reset();
        bookIdInput.value = '';
        formTitle.innerText = '添加新书籍';
        submitBtn.innerText = '保存书籍';
        cancelBtn.style.display = 'none';
    }

    // 字符转义，防止 XSS 注入风险
    function escapeHtml(string) {
        const matchHtmlRegExp = /["'&<>]/;
        const str = '' + string;
        const match = matchHtmlRegExp.exec(str);

        if (!match) return str;

        let escape;
        let html = '';
        let index = 0;
        let lastIndex = 0;

        for (index = match.index; index < str.length; index++) {
            switch (str.charCodeAt(index)) {
                case 34: escape = '&quot;'; break; 
                case 38: escape = '&amp;'; break;  
                case 39: escape = '&#39;'; break;  // 【已修正】：修复了单引号转义语法截断
                case 60: escape = '&lt;'; break;   
                case 62: escape = '&gt;'; break;   
                default: continue;
            }
            if (lastIndex !== index) html += str.substring(lastIndex, index);
            lastIndex = index + 1;
            html += escape;
        }
        return lastIndex !== index ? html + str.substring(lastIndex, index) : html;
    }