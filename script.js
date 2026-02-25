// ===== 1. 全局变量声明（必须最先） =====
let tasks = [];
console.log('1. tasks 已声明');

// ===== 2. 获取 DOM 元素 =====
const navHome = document.getElementById('nav-home');
const navAdd = document.getElementById('nav-add');
const navUnfinished = document.getElementById('nav-unfinished');
const navFinished = document.getElementById('nav-finished');
const contentArea = document.getElementById('content-area');

// ===== 3. 工具函数 =====
function removeActiveClass() {
    [navHome, navAdd, navUnfinished, navFinished].forEach(item => {
        if (item) item.classList.remove('active');
    });
}

// 紧急度优先级映射
const urgencyPriority = {
    'red': 1,
    'orange': 2,
    'yellow': 3,
    'green': 4
};

// 从 localStorage 加载任务
function loadTasks() {
    console.log('2. 执行 loadTasks');
    const stored = localStorage.getItem('tasks');
    if (stored) {
        tasks = JSON.parse(stored);
    } else {
        // 示例任务
        tasks = [
            {
                id: Date.now() - 100000,
                name: '完成数学作业',
                estimatedTime: '2小时',
                startDate: '2025-03-01',
                deadline: '2025-03-05',
                location: '图书馆',
                submitTo: '学习通',
                urgency: 'red',
                completed: false,
                completedAt: null
            },
            {
                id: Date.now() - 200000,
                name: '买日用品',
                estimatedTime: '1小时',
                startDate: '2025-03-02',
                deadline: '2025-03-03',
                location: '超市',
                submitTo: '家里',
                urgency: 'green',
                completed: false,
                completedAt: null
            }
        ];
    }
    console.log('3. tasks 加载完成', tasks);
}

// 保存 tasks 到 localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// 对未完成任务排序
function sortUnfinished(tasksArray) {
    return tasksArray
        .filter(task => !task.completed)
        .sort((a, b) => {
            if (urgencyPriority[a.urgency] !== urgencyPriority[b.urgency]) {
                return urgencyPriority[a.urgency] - urgencyPriority[b.urgency];
            }
            return new Date(a.deadline) - new Date(b.deadline);
        });
}

// ===== 4. 页面渲染函数 =====
function showHome() {
    console.log('4. 显示主页');
    removeActiveClass();
    navHome.classList.add('active');

    // 获取今天日期
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 生成未来5天的日期数组
    // 生成未来5天的日期数组（今天 + 未来4天）
    const days = [];
    for (let i = 0; i < 5; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        // 使用本地日期格式，确保与任务中的日期字符串一致
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const dateStr = `${year}-${month}-${day}`;
        days.push({ date: dateStr, tasks: [] });
    }

    // 筛选未完成任务
    const unfinished = tasks.filter(t => !t.completed);

    // 分配任务到对应日期
    days.forEach(day => {
        day.tasks = unfinished.filter(task =>
            task.startDate === day.date || task.deadline === day.date
        );
    });

    // 生成 HTML
    let html = `
        <div class="card">
            <h2>📅 最近5天安排</h2>
    `;

    days.forEach(day => {
        html += `<div class="day-section">`;
        html += `<h3>${day.date}</h3>`;
        if (day.tasks.length === 0) {
            html += `<p class="no-task">没有任务</p>`;
        } else {
            html += `<ul class="task-list">`;
            day.tasks.forEach(task => {
                let urgencyColor = '';
                switch (task.urgency) {
                    case 'red': urgencyColor = '#ff5252'; break;
                    case 'orange': urgencyColor = '#ffb74d'; break;
                    case 'yellow': urgencyColor = '#fff176'; break;
                    case 'green': urgencyColor = '#81c784'; break;
                }
                html += `
                    <li style="border-left: 5px solid ${urgencyColor};">
                        <strong>${task.name}</strong> - ${task.estimatedTime}<br>
                        <small>开始: ${task.startDate} | 截止: ${task.deadline}</small>
                    </li>
                `;
            });
            html += `</ul>`;
        }
        html += `</div>`;
    });

    html += `</div>`;
    contentArea.innerHTML = html;
}

function showAdd() {
    console.log('5. 显示添加表单');
    removeActiveClass();
    navAdd.classList.add('active');

    // 紧急度选项数据
    const urgencyOptions = [
        { value: 'red', label: '最紧急', color: '#ff5252' },
        { value: 'orange', label: '比较紧急', color: '#ffb74d' },
        { value: 'yellow', label: '正常', color: '#fff176' },
        { value: 'green', label: '不紧急', color: '#81c784' }
    ];

    // 构建表单 HTML
    let html = `
        <div class="card">
            <h2>➕ 添加新任务</h2>
            <form id="task-form">
                <div class="form-group">
                    <label>任务名称</label>
                    <input type="text" id="task-name" required>
                </div>
                <div class="form-group">
                    <label>预计完成时间 (例如: 2小时)</label>
                    <input type="text" id="task-time" required>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>开始日期</label>
                        <input type="date" id="task-start" required>
                    </div>
                    <div class="form-group">
                        <label>最晚截止日期</label>
                        <input type="date" id="task-deadline" required>
                    </div>
                </div>
                <div class="form-group">
                    <label>地点/软件</label>
                    <input type="text" id="task-location" required>
                </div>
                <div class="form-group">
                    <label>提交到哪里</label>
                    <input type="text" id="task-submit" required>
                </div>
                <div class="form-group">
                    <label>紧急程度</label>
                    <div class="urgency-selector" id="urgency-selector">
    `;

    urgencyOptions.forEach(opt => {
        html += `
            <div class="urgency-option" data-value="${opt.value}" style="background-color: ${opt.color};">
                ${opt.label}
            </div>
        `;
    });

    html += `
                    </div>
                    <input type="hidden" id="task-urgency" value="green">
                </div>
                <button type="submit" class="btn-submit">📅 更新安排表</button>
            </form>
        </div>
    `;

    contentArea.innerHTML = html;

    // 紧急度点击选择
    const urgencyOptionsDivs = document.querySelectorAll('.urgency-option');
    const urgencyHidden = document.getElementById('task-urgency');

    urgencyOptionsDivs.forEach(opt => {
        opt.addEventListener('click', function () {
            urgencyOptionsDivs.forEach(o => o.classList.remove('selected'));
            this.classList.add('selected');
            urgencyHidden.value = this.dataset.value;
        });
    });

    // 默认选中绿色
    const greenOption = document.querySelector('.urgency-option[data-value="green"]');
    if (greenOption) greenOption.classList.add('selected');

    // 表单提交事件
    document.getElementById('task-form').addEventListener('submit', function (e) {
        e.preventDefault();

        const name = document.getElementById('task-name').value;
        const estimatedTime = document.getElementById('task-time').value;
        const startDate = document.getElementById('task-start').value;
        const deadline = document.getElementById('task-deadline').value;
        const location = document.getElementById('task-location').value;
        const submitTo = document.getElementById('task-submit').value;
        const urgency = document.getElementById('task-urgency').value;

        const newTask = {
            id: Date.now(),
            name,
            estimatedTime,
            startDate,
            deadline,
            location,
            submitTo,
            urgency,
            completed: false,
            completedAt: null
        };

        tasks.push(newTask);
        saveTasks();

        alert('任务已添加！');
        this.reset();

        urgencyHidden.value = 'green';
        urgencyOptionsDivs.forEach(o => o.classList.remove('selected'));
        const greenOpt = document.querySelector('.urgency-option[data-value="green"]');
        if (greenOpt) greenOpt.classList.add('selected');

        // 添加后返回主页
        showHome();
    });
}

function showUnfinished() {
    console.log('6. 显示未完成清单');
    removeActiveClass();
    navUnfinished.classList.add('active');

    const unfinishedTasks = sortUnfinished(tasks);

    if (unfinishedTasks.length === 0) {
        contentArea.innerHTML = `
            <div class="card">
                <h2>⏳ 未完成清单</h2>
                <p style="color: #888;">暂时没有未完成的任务，去添加一个吧！</p>
            </div>
        `;
        return;
    }

    let html = `
        <div class="card">
            <h2>⏳ 未完成清单</h2>
            <table class="task-table">
                <thead>
                    <tr>
                        <th>完成</th>
                        <th>任务名称</th>
                        <th>预计耗时</th>
                        <th>开始日期</th>
                        <th>截止日期</th>
                        <th>地点/软件</th>
                        <th>提交到</th>
                        <th>紧急度</th>
                    </tr>
                </thead>
                <tbody>
    `;

    unfinishedTasks.forEach(task => {
        let urgencyColor = '';
        switch (task.urgency) {
            case 'red': urgencyColor = '#ff5252'; break;
            case 'orange': urgencyColor = '#ffb74d'; break;
            case 'yellow': urgencyColor = '#fff176'; break;
            case 'green': urgencyColor = '#81c784'; break;
        }

        html += `
            <tr data-id="${task.id}">
                <td><input type="checkbox" class="task-checkbox"></td>
                <td>${task.name}</td>
                <td>${task.estimatedTime}</td>
                <td>${task.startDate}</td>
                <td>${task.deadline}</td>
                <td>${task.location}</td>
                <td>${task.submitTo}</td>
                <td style="background-color: ${urgencyColor}; border-radius: 5px; text-align: center;">${task.urgency}</td>
            </tr>
        `;
    });

    html += `
                </tbody>
            </table>
        </div>
    `;

    contentArea.innerHTML = html;

    document.querySelectorAll('.task-checkbox').forEach(checkbox => {
        checkbox.addEventListener('change', function () {
            if (this.checked) {
                const row = this.closest('tr');
                const taskId = Number(row.dataset.id);
                const task = tasks.find(t => t.id === taskId);
                if (task) {
                    task.completed = true;
                    task.completedAt = Date.now();
                    saveTasks();
                    showUnfinished();
                }
            }
        });
    });
}

function showFinished() {
    console.log('7. 显示已完成清单');
    removeActiveClass();
    navFinished.classList.add('active');

    // 筛选已完成并按完成时间排序（升序：先完成的在前）
    const finishedTasks = tasks
        .filter(task => task.completed)
        .sort((a, b) => a.completedAt - b.completedAt);

    if (finishedTasks.length === 0) {
        contentArea.innerHTML = `
            <div class="card">
                <h2>✅ 已完成清单</h2>
                <p style="color: #888;">还没有完成的任务，加油！</p>
            </div>
        `;
        return;
    }

    let html = `
        <div class="card">
            <h2>✅ 已完成清单</h2>
            <table class="task-table">
                <thead>
                    <tr>
                        <th>取消完成</th>   <!-- 新增复选框列 -->
                        <th>任务名称</th>
                        <th>预计耗时</th>
                        <th>开始日期</th>
                        <th>截止日期</th>
                        <th>地点/软件</th>
                        <th>提交到</th>
                        <th>紧急度</th>
                        <th>完成时间</th>
                    </tr>
                </thead>
                <tbody>
    `;

    finishedTasks.forEach(task => {
        let urgencyColor = '';
        switch (task.urgency) {
            case 'red': urgencyColor = '#ff5252'; break;
            case 'orange': urgencyColor = '#ffb74d'; break;
            case 'yellow': urgencyColor = '#fff176'; break;
            case 'green': urgencyColor = '#81c784'; break;
        }

        const completedDate = new Date(task.completedAt).toLocaleString();

        html += `
            <tr data-id="${task.id}">
                <td><input type="checkbox" class="undo-checkbox" checked></td>  <!-- 默认勾选，表示已完成 -->
                <td>${task.name}</td>
                <td>${task.estimatedTime}</td>
                <td>${task.startDate}</td>
                <td>${task.deadline}</td>
                <td>${task.location}</td>
                <td>${task.submitTo}</td>
                <td style="background-color: ${urgencyColor}; border-radius: 5px; text-align: center;">${task.urgency}</td>
                <td>${completedDate}</td>
            </tr>
        `;
    });

    html += `
                </tbody>
            </table>
        </div>
    `;

    contentArea.innerHTML = html;

    // 为每个“取消完成”复选框添加事件监听
    document.querySelectorAll('.undo-checkbox').forEach(checkbox => {
        checkbox.addEventListener('change', function (e) {
            if (!this.checked) { // 只有当用户取消勾选时才触发（因为默认是勾选状态）
                const row = this.closest('tr');
                const taskId = Number(row.dataset.id);
                const task = tasks.find(t => t.id === taskId);
                if (task) {
                    // 将任务标记为未完成
                    task.completed = false;
                    task.completedAt = null;
                    saveTasks();
                    // 重新渲染已完成清单（任务会消失，因为已完成清单只显示 completed: true 的任务）
                    showFinished();
                }
            }
        });
    });
}

// ===== 5. 绑定点击事件 =====
if (navHome) navHome.addEventListener('click', showHome);
if (navAdd) navAdd.addEventListener('click', showAdd);
if (navUnfinished) navUnfinished.addEventListener('click', showUnfinished);
if (navFinished) navFinished.addEventListener('click', showFinished);

// ===== 6. 初始化数据并显示主页（必须最后执行） =====
loadTasks();  // 此时 tasks 已经声明
console.log('8. 数据加载完成，准备显示主页');
showHome();