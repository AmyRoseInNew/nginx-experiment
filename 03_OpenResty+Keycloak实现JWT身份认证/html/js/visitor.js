// json-server 的数据接口地址
const API_URL = '/books';
const visitorBookGrid = document.getElementById('visitorBookGrid');

// 页面加载完成后，自动获取并渲染图书
document.addEventListener('DOMContentLoaded', fetchBooksForVisitor);

async function fetchBooksForVisitor() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('网络请求失败');
        const books = await response.json();
        renderBooks(books);
    } catch (error) {
        console.error('获取书籍失败:', error);
        visitorBookGrid.innerHTML = `
            <p style="color: #ff6b6b; grid-column: 1/-1; text-align: center; padding: 20px;">
                无法连接到服务器，请检查 json-server 是否已启动！
            </p>`;
    }
}

function renderBooks(books) {
    if (books.length === 0) {
        visitorBookGrid.innerHTML = `
            <p style="grid-column: 1/-1; text-align: center; color: #999; padding: 4px;">
                书橱空空如也，等待管理员上架书籍~
            </p>`;
        return;
    }

    // 动态生成图书卡片：完全剔除“编辑”与“删除”按钮
    visitorBookGrid.innerHTML = books.map(book => `
        <div class="book-card" data-id="${book.id}">
            <h3>${escapeHtml(book.title)}</h3>
            <p><strong>作者：</strong>${escapeHtml(book.author)}</p>
            <p><strong>类型：</strong>${escapeHtml(book.type || '未分类')}</p>
            <p><strong>国家/地区：</strong>${escapeHtml(book.country || '未知')}</p>
            <div class="summary-box">
                <strong>简介：</strong>${escapeHtml(book.summary || '暂无简介')}
            </div>
        </div>
    `).join('');
}

// 辅助安全函数：防止恶意的 XSS 字符注入
function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, "&amp;")
              .replace(/</g, "&lt;")
              .replace(/>/g, "&gt;")
              .replace(/"/g, "&quot;")
              .replace(/'/g, "&#039;");
}