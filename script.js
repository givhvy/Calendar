// Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyA6-zTP8vBpAlfbiyfgP91ToW7tdbDajDQ",
    authDomain: "calendar-84ac3.firebaseapp.com",
    projectId: "calendar-84ac3",
    storageBucket: "calendar-84ac3.firebasestorage.app",
    messagingSenderId: "562863551039",
    appId: "1:562863551039:web:ae92e3b02ad17064abbe8a"
};

// Initialize Firebase
let db;
let useFirebase = false;

try {
    if (typeof firebase !== 'undefined') {
        firebase.initializeApp(firebaseConfig);
        db = firebase.firestore();
        useFirebase = true;
        console.log('🔥 Firestore initialized successfully');
    } else {
        console.log('📦 Using localStorage (Firebase not loaded)');
    }
} catch (error) {
    console.log('⚠️ Firestore initialization failed, using localStorage', error);
}

// State management
let currentDate = new Date();
let selectedDate = new Date();
let tasks = [];
let dragStartTime = null;
let dragEndTime = null;
let isDragging = false;
let currentDragDay = null;
let editingTaskId = null;
let selectedColor = '#4285f4';
let contextMenuTask = null;

// Theme management
function initializeTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    if (savedTheme === 'light') {
        document.documentElement.classList.remove('dark');
    } else {
        document.documentElement.classList.add('dark');
    }
    updateThemeIcons();
}

function toggleTheme() {
    const html = document.documentElement;
    const isDark = html.classList.contains('dark');

    if (isDark) {
        html.classList.remove('dark');
        localStorage.setItem('theme', 'light');
    } else {
        html.classList.add('dark');
        localStorage.setItem('theme', 'dark');
    }

    updateThemeIcons();
}

function updateThemeIcons() {
    const isDark = document.documentElement.classList.contains('dark');
    const sunIcon = document.getElementById('sunIcon');
    const moonIcon = document.getElementById('moonIcon');

    if (isDark) {
        sunIcon.classList.add('hidden');
        moonIcon.classList.remove('hidden');
    } else {
        sunIcon.classList.remove('hidden');
        moonIcon.classList.add('hidden');
    }
}

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    initializeTheme();
    loadTasks();
    renderCalendar();
    renderMiniCalendar();
    setupEventListeners();
    updateCurrentMonthDisplay();
});

// Load tasks from Firestore or localStorage
function loadTasks() {
    if (useFirebase) {
        db.collection('tasks').onSnapshot((snapshot) => {
            tasks = [];
            snapshot.forEach((doc) => {
                tasks.push({
                    id: doc.id,
                    ...doc.data()
                });
            });
            renderCalendar();
        }, (error) => {
            console.error('Error loading tasks:', error);
        });
    } else {
        const stored = localStorage.getItem('calendarTasks');
        if (stored) {
            tasks = JSON.parse(stored);
        }
    }
}

// Save tasks to Firestore or localStorage
async function saveTasks() {
    if (useFirebase) {
        // Firestore uses real-time sync, no need to manually save all tasks
        // Individual add/update/delete operations handle saving
    } else {
        localStorage.setItem('calendarTasks', JSON.stringify(tasks));
    }
}

// Setup event listeners
function setupEventListeners() {
    // Navigation
    document.getElementById('todayBtn').addEventListener('click', () => {
        currentDate = new Date();
        selectedDate = new Date();
        renderCalendar();
        renderMiniCalendar();
        updateCurrentMonthDisplay();
    });

    document.getElementById('prevBtn').addEventListener('click', () => {
        currentDate.setDate(currentDate.getDate() - 7);
        renderCalendar();
        updateCurrentMonthDisplay();
    });

    document.getElementById('nextBtn').addEventListener('click', () => {
        currentDate.setDate(currentDate.getDate() + 7);
        renderCalendar();
        updateCurrentMonthDisplay();
    });

    // Modals
    document.getElementById('createBtn').addEventListener('click', () => {
        openTaskModal();
    });

    // Mobile create button
    const createBtnMobile = document.getElementById('createBtnMobile');
    if (createBtnMobile) {
        createBtnMobile.addEventListener('click', () => {
            openTaskModal();
        });
    }

    document.getElementById('settingsBtn').addEventListener('click', () => {
        openSettingsModal();
    });

    document.getElementById('themeToggle').addEventListener('click', toggleTheme);

    document.getElementById('closeModal').addEventListener('click', closeTaskModal);
    document.getElementById('cancelBtn').addEventListener('click', closeTaskModal);
    document.getElementById('closeSettings').addEventListener('click', closeSettingsModal);
    document.getElementById('closeSettingsBtn').addEventListener('click', closeSettingsModal);

    // Task form
    document.getElementById('saveBtn').addEventListener('click', saveTask);
    document.getElementById('deleteBtn').addEventListener('click', deleteTask);

    // Color picker
    document.querySelectorAll('.color-option').forEach(option => {
        option.addEventListener('click', (e) => {
            document.querySelectorAll('.color-option').forEach(o => {
                o.classList.remove('ring-2', 'ring-white', 'ring-offset-2', 'ring-offset-dark-600');
            });
            e.target.classList.add('ring-2', 'ring-white', 'ring-offset-2', 'ring-offset-dark-600');
            selectedColor = e.target.dataset.color;
        });
    });

    // Click outside modal to close
    document.getElementById('taskModal').addEventListener('click', (e) => {
        if (e.target.id === 'taskModal') {
            closeTaskModal();
        }
    });

    document.getElementById('settingsModal').addEventListener('click', (e) => {
        if (e.target.id === 'settingsModal') {
            closeSettingsModal();
        }
    });

    // Context menu
    document.querySelectorAll('.context-menu-item').forEach(item => {
        item.addEventListener('click', handleContextMenuAction);
    });

    // Close context menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.context-menu')) {
            closeContextMenu();
        }
    });
}

// Update current month display
function updateCurrentMonthDisplay() {
    const monthNames = ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
                        'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'];
    document.getElementById('currentMonth').textContent =
        `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
}

// Render main calendar
function renderCalendar() {
    const startOfWeek = getStartOfWeek(currentDate);
    const days = [];

    for (let i = 0; i < 7; i++) {
        const day = new Date(startOfWeek);
        day.setDate(startOfWeek.getDate() + i);
        days.push(day);
    }

    renderCalendarHeader(days);
    renderCalendarGrid(days);
}

// Get start of week (Monday)
function getStartOfWeek(date) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    d.setDate(diff);
    d.setHours(0, 0, 0, 0);
    return d;
}

// Render calendar header
function renderCalendarHeader(days) {
    const header = document.getElementById('calendarHeader');
    header.className = 'calendar-table bg-dark-600 border-b border-dark-300 sticky top-0 z-10';
    header.style.gridTemplateColumns = '60px repeat(7, 1fr)';

    const dayNames = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let html = '<div class="calendar-row">';
    html += '<div class="time-cell" style="height: 80px;"></div>'; // Empty cell for time column

    days.forEach((day, index) => {
        const isToday = day.getTime() === today.getTime();
        html += `
            <div class="calendar-cell calendar-col-${index} text-center ${isToday ? 'bg-dark-500' : ''}" style="height: 80px; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 8px 4px; border-top: 1px solid var(--border-color);">
                <div class="text-xs font-medium text-gray-400 uppercase">${dayNames[index]}</div>
                <div class="${isToday ? 'inline-flex items-center justify-center w-11 h-11 mt-1 bg-accent text-dark-700 rounded-full font-semibold text-2xl' : 'text-2xl text-gray-100 mt-1'}">${day.getDate()}</div>
            </div>
        `;
    });
    html += '</div>';

    header.innerHTML = html;
}

// Render calendar grid
function renderCalendarGrid(days) {
    const grid = document.getElementById('calendarGrid');
    grid.className = 'flex-1 overflow-y-auto relative';

    let html = '<div class="calendar-wrapper" style="position: relative; width: 100%; min-height: 1152px;">';
    html += '<div class="calendar-table">';

    // Render each hour as a row
    for (let hour = 0; hour < 24; hour++) {
        html += '<div class="calendar-row">';

        // Time cell
        html += `<div class="time-cell text-xs text-gray-400">${hour}:00</div>`;

        // Day cells
        days.forEach((day, dayIndex) => {
            const cellId = `cell-${dayIndex}-${hour}`;
            html += `<div class="calendar-cell calendar-col-${dayIndex} cursor-pointer hover:bg-white/5 transition-colors duration-150"
                          data-date="${day.toISOString()}"
                          data-hour="${hour}"
                          data-day-index="${dayIndex}"
                          id="${cellId}"></div>`;
        });

        html += '</div>';
    }

    html += '</div>';

    // Add day columns containers for events
    html += '<div style="position: absolute; top: 0; left: 60px; right: 0; bottom: 0; display: grid; grid-template-columns: repeat(7, 1fr); pointer-events: none; z-index: 2;">';
    days.forEach((day, index) => {
        html += `<div class="relative" data-date="${day.toISOString()}" data-day-index="${index}" style="pointer-events: none;"></div>`;
    });
    html += '</div>';
    html += '</div>';

    grid.innerHTML = html;

    // Add drag events to hour cells
    setupDragEvents();

    // Render tasks
    renderTasks(days);

    // Add current time indicator
    addCurrentTimeIndicator(days);
}

// Add current time indicator
function addCurrentTimeIndicator(days) {
    const now = new Date();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Find today's index in the week
    let todayIndex = -1;
    days.forEach((day, index) => {
        const dayDate = new Date(day);
        dayDate.setHours(0, 0, 0, 0);
        if (dayDate.getTime() === today.getTime()) {
            todayIndex = index;
        }
    });

    if (todayIndex === -1) return; // Today is not in current week

    // Calculate position
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const totalMinutes = hours * 60 + minutes;
    const pixelsFromTop = (totalMinutes / 60) * 48; // 48px per hour

    // Create time indicator
    const indicator = document.createElement('div');
    indicator.id = 'currentTimeIndicator';
    indicator.style.position = 'absolute';
    indicator.style.left = '60px';
    indicator.style.right = '0';
    indicator.style.top = `${pixelsFromTop}px`;
    indicator.style.height = '2px';
    indicator.style.zIndex = '100';
    indicator.style.pointerEvents = 'none';
    indicator.style.display = 'grid';
    indicator.style.gridTemplateColumns = 'repeat(7, 1fr)';

    // Add the red line only on today's column
    for (let i = 0; i < 7; i++) {
        const column = document.createElement('div');
        column.style.position = 'relative';

        if (i === todayIndex) {
            // Red line
            const line = document.createElement('div');
            line.style.position = 'absolute';
            line.style.left = '0';
            line.style.right = '0';
            line.style.height = '2px';
            line.style.background = '#ea4335';
            line.style.boxShadow = '0 1px 3px rgba(234, 67, 53, 0.5)';

            // Red circle
            const circle = document.createElement('div');
            circle.style.position = 'absolute';
            circle.style.left = '-6px';
            circle.style.top = '-4px';
            circle.style.width = '10px';
            circle.style.height = '10px';
            circle.style.borderRadius = '50%';
            circle.style.background = '#ea4335';
            circle.style.boxShadow = '0 1px 3px rgba(234, 67, 53, 0.5)';

            column.appendChild(line);
            column.appendChild(circle);
        }

        indicator.appendChild(column);
    }

    // Add to calendar wrapper
    const calendarWrapper = document.querySelector('.calendar-wrapper');
    if (calendarWrapper) {
        // Remove old indicator if exists
        const oldIndicator = document.getElementById('currentTimeIndicator');
        if (oldIndicator) {
            oldIndicator.remove();
        }
        calendarWrapper.appendChild(indicator);
    }

    // Update every minute
    setTimeout(() => {
        const days = [];
        const startOfWeek = getStartOfWeek(currentDate);
        for (let i = 0; i < 7; i++) {
            const day = new Date(startOfWeek);
            day.setDate(startOfWeek.getDate() + i);
            days.push(day);
        }
        addCurrentTimeIndicator(days);
    }, 60000); // Update every 60 seconds
}

// Setup drag events
function setupDragEvents() {
    const hourCells = document.querySelectorAll('.calendar-cell');

    hourCells.forEach(cell => {
        cell.addEventListener('mousedown', (e) => {
            const target = e.target.closest('.calendar-cell');
            if (!target) return;

            isDragging = true;
            currentDragDay = new Date(target.dataset.date);
            dragStartTime = parseInt(target.dataset.hour);
            dragEndTime = dragStartTime + 1;
            target.classList.add('bg-accent/20');
        });

        cell.addEventListener('mouseenter', (e) => {
            if (isDragging) {
                const target = e.target.closest('.calendar-cell');
                if (!target) return;

                const dragDay = new Date(target.dataset.date);

                if (dragDay.getTime() === currentDragDay.getTime()) {
                    const hour = parseInt(target.dataset.hour);
                    if (hour >= dragStartTime) {
                        dragEndTime = hour + 1;
                        updateDragHighlight();
                    }
                }
            }
        });
    });

    document.addEventListener('mouseup', () => {
        if (isDragging) {
            isDragging = false;
            document.querySelectorAll('.calendar-cell').forEach(cell => {
                cell.classList.remove('bg-accent/20');
            });

            if (dragStartTime !== null && dragEndTime !== null) {
                openTaskModal(currentDragDay, dragStartTime, dragEndTime);
            }

            dragStartTime = null;
            dragEndTime = null;
            currentDragDay = null;
        }
    });
}

// Update drag highlight
function updateDragHighlight() {
    document.querySelectorAll('.calendar-cell').forEach(cell => {
        cell.classList.remove('bg-accent/20');
    });

    if (!currentDragDay) return;

    // Find day index
    const allCells = document.querySelectorAll('.calendar-cell');
    let dayIndex = null;

    allCells.forEach(cell => {
        const cellDate = new Date(cell.dataset.date);
        if (cellDate.getTime() === currentDragDay.getTime()) {
            dayIndex = parseInt(cell.dataset.dayIndex);
            return;
        }
    });

    if (dayIndex === null) return;

    // Highlight cells in the drag range
    for (let hour = dragStartTime; hour < dragEndTime; hour++) {
        const cell = document.querySelector(`.calendar-cell[data-day-index="${dayIndex}"][data-hour="${hour}"]`);
        if (cell) {
            cell.classList.add('bg-accent/20');
        }
    }
}

// Render tasks
function renderTasks(days) {
    days.forEach((day, dayIndex) => {
        // Find the event container for this day
        const dayColumn = document.querySelector(`[data-day-index="${dayIndex}"][style*="pointer-events: none"]`);
        if (!dayColumn) return;

        const dayTasks = getTasksForDay(day);

        dayTasks.forEach(task => {
            const eventEl = createEventElement(task);
            dayColumn.appendChild(eventEl);
        });
    });
}

// Get tasks for a specific day
function getTasksForDay(day) {
    const dayStr = day.toISOString().split('T')[0];
    const tasksForDay = [];

    // Get day of week (0 = Monday, 1 = Tuesday, ... 6 = Sunday)
    const dayOfWeek = day.getDay() === 0 ? 6 : day.getDay() - 1;

    tasks.forEach(task => {
        if (task.repeat) {
            // Check if this task should appear on this day of week
            if (!task.repeatDays) {
                // Backward compatibility: if no repeatDays, show on all days
                tasksForDay.push(task);
            } else if (task.repeatDays[dayOfWeek]) {
                // Only show if this day is selected
                tasksForDay.push(task);
            }
        } else if (task.date === dayStr) {
            // Show one-time tasks
            tasksForDay.push(task);
        }
    });

    return tasksForDay;
}

// Create event element
function createEventElement(task) {
    const eventEl = document.createElement('div');
    eventEl.className = 'event rounded-md px-2 py-1 text-white cursor-pointer overflow-hidden z-10 shadow-md hover:shadow-lg transition-shadow duration-200';
    eventEl.style.backgroundColor = task.color;
    eventEl.style.top = `${task.startHour * 48}px`;
    eventEl.style.height = `${(task.endHour - task.startHour) * 48}px`;
    eventEl.style.pointerEvents = 'auto';
    eventEl.dataset.taskId = task.id;

    eventEl.innerHTML = `
        <div class="font-medium text-sm whitespace-nowrap overflow-hidden text-ellipsis">${task.title}</div>
        <div class="text-xs opacity-90 mt-0.5">${formatTime(task.startHour)}:00 - ${formatTime(task.endHour)}:00</div>
    `;

    // Left click to edit
    eventEl.addEventListener('click', (e) => {
        e.stopPropagation();
        openTaskModal(null, null, null, task);
    });

    // Right click for context menu
    eventEl.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openContextMenu(e.clientX, e.clientY, task);
    });

    return eventEl;
}

// Open context menu
function openContextMenu(x, y, task) {
    const contextMenu = document.getElementById('contextMenu');
    contextMenuTask = task;

    // Position the menu
    contextMenu.style.left = `${x}px`;
    contextMenu.style.top = `${y}px`;
    contextMenu.classList.remove('hidden');
    contextMenu.classList.add('flex', 'flex-col');

    // Adjust if menu goes off screen
    setTimeout(() => {
        const rect = contextMenu.getBoundingClientRect();
        if (rect.right > window.innerWidth) {
            contextMenu.style.left = `${window.innerWidth - rect.width - 10}px`;
        }
        if (rect.bottom > window.innerHeight) {
            contextMenu.style.top = `${window.innerHeight - rect.height - 10}px`;
        }
    }, 0);
}

// Close context menu
function closeContextMenu() {
    const contextMenu = document.getElementById('contextMenu');
    contextMenu.classList.add('hidden');
    contextMenu.classList.remove('flex', 'flex-col');
    contextMenuTask = null;
}

// Handle context menu actions
function handleContextMenuAction(e) {
    if (!contextMenuTask) return;

    const action = e.currentTarget.dataset.action;
    const color = e.currentTarget.dataset.color;

    if (action === 'edit') {
        openTaskModal(null, null, null, contextMenuTask);
    } else if (action === 'color' && color) {
        changeTaskColor(contextMenuTask.id, color);
    } else if (action === 'delete') {
        deleteTaskById(contextMenuTask.id);
    }

    closeContextMenu();
}

// Change task color
function changeTaskColor(taskId, color) {
    if (useFirebase) {
        db.collection('tasks').doc(taskId).update({ color })
            .then(() => {
                console.log('Task color updated successfully');
            })
            .catch((error) => {
                console.error('Error updating task color:', error);
                alert('Lỗi khi thay đổi màu');
            });
    } else {
        const taskIndex = tasks.findIndex(t => t.id === taskId);
        if (taskIndex !== -1) {
            tasks[taskIndex].color = color;
            saveTasks();
            renderCalendar();
        }
    }
}

// Delete task by ID
function deleteTaskById(taskId) {
    if (confirm('Bạn có chắc muốn xóa task này?')) {
        if (useFirebase) {
            db.collection('tasks').doc(taskId).delete()
                .then(() => {
                    console.log('Task deleted successfully');
                })
                .catch((error) => {
                    console.error('Error deleting task:', error);
                    alert('Lỗi khi xóa task');
                });
        } else {
            tasks = tasks.filter(t => t.id !== taskId);
            saveTasks();
            renderCalendar();
        }
    }
}

// Format time
function formatTime(hour) {
    return hour.toString().padStart(2, '0');
}

// Open task modal
function openTaskModal(date = null, startHour = null, endHour = null, task = null) {
    const modal = document.getElementById('taskModal');
    const modalTitle = document.getElementById('modalTitle');
    const deleteBtn = document.getElementById('deleteBtn');

    if (task) {
        // Edit mode
        modalTitle.textContent = 'Chỉnh sửa Task';
        document.getElementById('taskTitle').value = task.title;
        document.getElementById('taskStartTime').value = `${formatTime(task.startHour)}:00`;
        document.getElementById('taskEndTime').value = `${formatTime(task.endHour)}:00`;
        document.getElementById('taskRepeat').checked = task.repeat;
        document.getElementById('taskDescription').value = task.description || '';
        selectedColor = task.color;
        editingTaskId = task.id;
        deleteBtn.classList.remove('hidden');

        // Select color
        document.querySelectorAll('.color-option').forEach(option => {
            if (option.dataset.color === task.color) {
                option.classList.add('ring-2', 'ring-white', 'ring-offset-2', 'ring-offset-dark-600');
            } else {
                option.classList.remove('ring-2', 'ring-white', 'ring-offset-2', 'ring-offset-dark-600');
            }
        });
    } else {
        // Create mode
        modalTitle.textContent = 'Thêm Task';
        document.getElementById('taskTitle').value = '';
        document.getElementById('taskStartTime').value = startHour !== null ? `${formatTime(startHour)}:00` : '09:00';
        document.getElementById('taskEndTime').value = endHour !== null ? `${formatTime(endHour)}:00` : '10:00';
        document.getElementById('taskRepeat').checked = true;
        document.getElementById('taskDescription').value = '';
        selectedColor = '#4285f4';
        editingTaskId = null;
        deleteBtn.classList.add('hidden');

        // Select default color
        document.querySelectorAll('.color-option').forEach(option => {
            if (option.dataset.color === '#4285f4') {
                option.classList.add('ring-2', 'ring-white', 'ring-offset-2', 'ring-offset-dark-600');
            } else {
                option.classList.remove('ring-2', 'ring-white', 'ring-offset-2', 'ring-offset-dark-600');
            }
        });
    }

    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

// Close task modal
function closeTaskModal() {
    const modal = document.getElementById('taskModal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    editingTaskId = null;
}

// Save task
function saveTask() {
    const title = document.getElementById('taskTitle').value.trim();
    const startTime = document.getElementById('taskStartTime').value;
    const endTime = document.getElementById('taskEndTime').value;
    const repeat = document.getElementById('taskRepeat').checked;
    const description = document.getElementById('taskDescription').value.trim();

    if (!title) {
        alert('Vui lòng nhập tiêu đề task');
        return;
    }

    const startHour = parseInt(startTime.split(':')[0]);
    const endHour = parseInt(endTime.split(':')[0]);

    if (endHour <= startHour) {
        alert('Thời gian kết thúc phải sau thời gian bắt đầu');
        return;
    }

    if (editingTaskId) {
        // Update existing task
        const taskData = {
            title,
            startHour,
            endHour,
            color: selectedColor,
            repeat,
            description
        };

        if (useFirebase) {
            db.collection('tasks').doc(editingTaskId).update(taskData)
                .then(() => {
                    console.log('Task updated successfully');
                })
                .catch((error) => {
                    console.error('Error updating task:', error);
                    alert('Lỗi khi cập nhật task');
                });
        } else {
            const taskIndex = tasks.findIndex(t => t.id === editingTaskId);
            if (taskIndex !== -1) {
                tasks[taskIndex] = {
                    ...tasks[taskIndex],
                    ...taskData
                };
                saveTasks();
            }
        }
    } else {
        // Create new task
        const newTask = {
            title,
            startHour,
            endHour,
            color: selectedColor,
            repeat,
            description,
            date: currentDragDay ? currentDragDay.toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
            repeatDays: repeat ? [true, true, true, true, true, true, true] : null // All days by default if repeat
        };

        if (useFirebase) {
            db.collection('tasks').add(newTask)
                .then((docRef) => {
                    console.log('Task created with ID:', docRef.id);
                })
                .catch((error) => {
                    console.error('Error creating task:', error);
                    alert('Lỗi khi tạo task');
                });
        } else {
            newTask.id = Date.now().toString();
            tasks.push(newTask);
            saveTasks();
        }
    }

    closeTaskModal();
}

// Delete task
function deleteTask() {
    if (editingTaskId && confirm('Bạn có chắc muốn xóa task này?')) {
        if (useFirebase) {
            db.collection('tasks').doc(editingTaskId).delete()
                .then(() => {
                    console.log('Task deleted successfully');
                    closeTaskModal();
                })
                .catch((error) => {
                    console.error('Error deleting task:', error);
                    alert('Lỗi khi xóa task');
                });
        } else {
            tasks = tasks.filter(t => t.id !== editingTaskId);
            saveTasks();
            closeTaskModal();
            renderCalendar();
        }
    }
}

// Open settings modal
function openSettingsModal() {
    const modal = document.getElementById('settingsModal');
    renderRepeatingTasksList();
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

// Close settings modal
function closeSettingsModal() {
    const modal = document.getElementById('settingsModal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

// Render repeating tasks list
function renderRepeatingTasksList() {
    const container = document.getElementById('repeatingTasksList');
    const repeatingTasks = tasks.filter(t => t.repeat);

    if (repeatingTasks.length === 0) {
        container.innerHTML = '<p class="text-gray-400 text-sm text-center py-8">Chưa có task lặp lại nào</p>';
        return;
    }

    const dayNames = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

    let html = '';
    repeatingTasks.forEach(task => {
        // Initialize repeatDays if not exists (for backward compatibility)
        if (!task.repeatDays) {
            task.repeatDays = [true, true, true, true, true, true, true]; // All days by default
        }

        html += `
            <div class="relative p-4 bg-dark-500 border border-dark-300 rounded-lg">
                <div class="absolute left-0 top-0 bottom-0 w-1 rounded-l-lg" style="background: ${task.color}"></div>
                <div class="pl-3">
                    <div class="flex items-start justify-between mb-3">
                        <div class="flex-1">
                            <div class="font-medium text-gray-100">${task.title}</div>
                            <div class="text-sm text-gray-400 mt-1">${formatTime(task.startHour)}:00 - ${formatTime(task.endHour)}:00</div>
                        </div>
                        <div class="flex gap-2">
                            <button onclick="editTaskFromSettings('${task.id}')" class="px-3 py-1.5 bg-dark-600 hover:bg-dark-500 border border-dark-300 rounded text-sm transition-colors duration-200">
                                Sửa
                            </button>
                            <button onclick="deleteTaskFromSettings('${task.id}')" class="px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded text-sm transition-colors duration-200">
                                Xóa
                            </button>
                        </div>
                    </div>
                    <div class="flex flex-col gap-2">
                        <div class="text-xs text-gray-400 font-medium uppercase">Lặp lại vào:</div>
                        <div class="flex gap-2 flex-wrap">
                            ${dayNames.map((dayName, index) => `
                                <label class="flex items-center gap-1.5 px-3 py-1.5 bg-dark-600 border border-dark-300 rounded cursor-pointer hover:bg-dark-500 transition-colors duration-200 ${task.repeatDays[index] ? 'ring-2 ring-accent border-accent' : ''}">
                                    <input type="checkbox"
                                           class="w-3.5 h-3.5 rounded border-dark-300 text-accent focus:ring-accent focus:ring-offset-dark-600"
                                           ${task.repeatDays[index] ? 'checked' : ''}
                                           onchange="toggleTaskDay('${task.id}', ${index})">
                                    <span class="text-sm">${dayName}</span>
                                </label>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

// Toggle task day
window.toggleTaskDay = function(taskId, dayIndex) {
    if (useFirebase) {
        const task = tasks.find(t => t.id === taskId);
        if (task) {
            if (!task.repeatDays) {
                task.repeatDays = [true, true, true, true, true, true, true];
            }
            task.repeatDays[dayIndex] = !task.repeatDays[dayIndex];

            db.collection('tasks').doc(taskId).update({ repeatDays: task.repeatDays })
                .then(() => {
                    console.log('Task repeat days updated');
                    renderRepeatingTasksList();
                    renderCalendar();
                })
                .catch((error) => {
                    console.error('Error updating repeat days:', error);
                    alert('Lỗi khi cập nhật lịch lặp lại');
                });
        }
    } else {
        const taskIndex = tasks.findIndex(t => t.id === taskId);
        if (taskIndex !== -1) {
            if (!tasks[taskIndex].repeatDays) {
                tasks[taskIndex].repeatDays = [true, true, true, true, true, true, true];
            }
            tasks[taskIndex].repeatDays[dayIndex] = !tasks[taskIndex].repeatDays[dayIndex];
            saveTasks();
            renderRepeatingTasksList();
            renderCalendar();
        }
    }
};

// Edit task from settings
window.editTaskFromSettings = function(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        closeSettingsModal();
        openTaskModal(null, null, null, task);
    }
};

// Delete task from settings
window.deleteTaskFromSettings = function(taskId) {
    if (confirm('Bạn có chắc muốn xóa task này?')) {
        tasks = tasks.filter(t => t.id !== taskId);
        saveTasks();
        renderRepeatingTasksList();
        renderCalendar();
    }
};

// Render mini calendar
function renderMiniCalendar() {
    const miniCalendar = document.getElementById('miniCalendar');
    const today = new Date();
    const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
    const prevLastDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 0);

    const firstDayIndex = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;
    const lastDayDate = lastDay.getDate();
    const prevLastDayDate = prevLastDay.getDate();

    let html = '<table class="w-full border-collapse"><thead><tr>';
    const dayNames = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
    dayNames.forEach(name => {
        html += `<th class="p-2 text-xs font-medium text-gray-400 text-center">${name}</th>`;
    });
    html += '</tr></thead><tbody><tr>';

    let dayCount = 1;
    let nextMonthDay = 1;

    for (let i = 0; i < 42; i++) {
        if (i > 0 && i % 7 === 0) {
            html += '</tr><tr>';
        }

        if (i < firstDayIndex) {
            const day = prevLastDayDate - firstDayIndex + i + 1;
            html += `<td class="p-1.5 text-center text-xs text-gray-600 cursor-pointer">${day}</td>`;
        } else if (dayCount <= lastDayDate) {
            const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), dayCount);
            const isToday = date.toDateString() === today.toDateString();
            const isSelected = date.toDateString() === selectedDate.toDateString();

            let className = 'p-1.5 text-center text-xs cursor-pointer rounded-full transition-all duration-200 hover:bg-dark-400';
            if (isToday) {
                className += ' bg-accent text-dark-700 font-semibold';
            } else if (isSelected) {
                className += ' bg-dark-400 text-accent font-medium';
            }

            html += `<td class="${className}" onclick="selectMiniCalendarDate(${date.getTime()})">${dayCount}</td>`;
            dayCount++;
        } else {
            html += `<td class="p-1.5 text-center text-xs text-gray-600 cursor-pointer">${nextMonthDay}</td>`;
            nextMonthDay++;
        }
    }

    html += '</tr></tbody></table>';
    miniCalendar.innerHTML = html;
}

// Select date from mini calendar
window.selectMiniCalendarDate = function(timestamp) {
    selectedDate = new Date(timestamp);
    currentDate = new Date(timestamp);
    renderCalendar();
    renderMiniCalendar();
    updateCurrentMonthDisplay();
};
