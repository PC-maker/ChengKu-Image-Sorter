// DOM 元素
const setupPanel = document.getElementById('setupPanel');
const reviewPanel = document.getElementById('reviewPanel');
const resultsPanel = document.getElementById('resultsPanel');
const comparisonPanel = document.getElementById('comparisonPanel');
const themeToggle = document.getElementById('themeToggle');
const selectFilesBtn = document.getElementById('selectFilesBtn');
const fileList = document.getElementById('fileList');
const thumbnailList = document.getElementById('thumbnailList');
const startBtn = document.getElementById('startBtn');
const selectAllBtn = document.getElementById('selectAllBtn');
const deselectAllBtn = document.getElementById('deselectAllBtn');
const deleteModeBtn = document.getElementById('deleteModeBtn');
const imageFrame = document.getElementById('imageFrame');
const currentImage = document.getElementById('currentImage');
const imageName = document.getElementById('imageName');
const imageCounter = document.getElementById('imageCounter');
const imageMeta = document.getElementById('imageMeta');
const filePathEl = document.getElementById('filePath');
const resolutionEl = document.getElementById('resolution');
const fileSizeEl = document.getElementById('fileSize');
const captureTimeEl = document.getElementById('captureTime');
const cameraModelEl = document.getElementById('cameraModel');
const imageRatingEl = document.getElementById('imageRating');
const ratingStars = document.getElementById('ratingStars');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const keepBtn = document.getElementById('keepBtn');
const unkeepBtn = document.getElementById('unkeepBtn');
const finishBtn = document.getElementById('finishBtn');
const addImageBtn = document.getElementById('addImageBtn');
const compareSimilarBtn = document.getElementById('compareSimilarBtn');
const similarityControls = document.getElementById('similarityControls');
const similarityToggle = document.getElementById('similarityToggle');
const backToReviewBtn = document.getElementById('backToReviewBtn');
const prevGroupBtn = document.getElementById('prevGroupBtn');
const nextGroupBtn = document.getElementById('nextGroupBtn');
const groupCounter = document.getElementById('groupCounter');
const totalImagesEl = document.getElementById('totalImages');
const keptImagesEl = document.getElementById('keptImages');
const skippedImagesEl = document.getElementById('skippedImages');
const exportBtn = document.getElementById('exportBtn');
const namingRule = document.getElementById('namingRule');
const includeRatings = document.getElementById('includeRatings');
const exportProgress = document.getElementById('exportProgress');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const exportResult = document.getElementById('exportResult');
const exportMessage = document.getElementById('exportMessage');
const openFolderBtn = document.getElementById('openFolderBtn');
const newSessionBtn = document.getElementById('newSessionBtn');
const modifyBtn = document.getElementById('modifyBtn');
const confirmModal = document.getElementById('confirmModal');
const modalTitle = document.getElementById('modalTitle');
const modalMessage = document.getElementById('modalMessage');
const modalConfirm = document.getElementById('modalConfirm');
const modalCancel = document.getElementById('modalCancel');
const loadingOverlay = document.getElementById('loadingOverlay');
const loadingText = document.getElementById('loadingText');
const comparisonLayout = document.getElementById('comparisonLayout');

// 新增DOM元素 - 预览功能
// 新增DOM元素 - 预览功能
const viewPreviewBtn = document.getElementById('viewPreviewBtn');
const restartAppBtn = document.getElementById('restartAppBtn');const previewGridContainer = document.getElementById('previewGridContainer');
const previewGrid = document.getElementById('previewGrid');
const closePreviewBtn = document.getElementById('closePreviewBtn');
const previewModal = document.getElementById('previewModal');
const previewModalClose = document.getElementById('previewModalClose');
const previewModalImage = document.getElementById('previewModalImage');
const previewModalPrev = document.getElementById('previewModalPrev');
const previewModalNext = document.getElementById('previewModalNext');
const previewModalInfo = document.getElementById('previewModalInfo');

// 状态变量
let images = [];
let currentIndex = 0;
let keptFiles = [];
let imageRatings = [];
let isZoomed = false;
let currentScale = 1;
let isDragging = false;
let startX, startY, translateX = 0, translateY = 0;
let currentImagePath = null;
let dragStartX, dragStartY;
let hasDragged = false;
let isDarkMode = localStorage.getItem('darkMode') === 'true';
let isDeleteMode = false;
let selectedForDelete = new Set();
let batchDeleteBtn = null;

// 新增状态变量
let enableSimilarityDetection = false;
let similarGroups = [];
let currentGroupIndex = -1;
let currentExportPath = null;

// 预览功能状态变量
let previewImages = [];
let currentPreviewIndex = 0;
let isLoadingPreview = false;
let previewObserver = null;

// 对比页面状态变量
let comparisonZoomStates = { left: { zoomed: false, scale: 1, translateX: 0, translateY: 0 }, right: { zoomed: false, scale: 1, translateX: 0, translateY: 0 } };
let comparisonDragStates = { left: { dragging: false, startX: 0, startY: 0 }, right: { dragging: false, startX: 0, startY: 0 } };

// 初始化
function init() {
    // 应用主题
    applyTheme();
    
    // 事件监听
    themeToggle.addEventListener('click', toggleTheme);
    selectFilesBtn.addEventListener('click', handleFileSelection);
    startBtn.addEventListener('click', startReview);
    selectAllBtn.addEventListener('click', () => batchSelectAll());
    deselectAllBtn.addEventListener('click', () => batchDeselectAll());
    deleteModeBtn.addEventListener('click', toggleDeleteMode);
    prevBtn.addEventListener('click', prevImage);
    nextBtn.addEventListener('click', nextImage);
    keepBtn.addEventListener('click', keepImage);
    unkeepBtn.addEventListener('click', unkeepImage);
    finishBtn.addEventListener('click', () => showModal('完成筛选', '确定要完成筛选吗？', finishReview));
    addImageBtn.addEventListener('click', handleAddImages);
    compareSimilarBtn.addEventListener('click', enterComparisonMode);
    backToReviewBtn.addEventListener('click', exitComparisonMode);
    prevGroupBtn.addEventListener('click', prevSimilarGroup);
    nextGroupBtn.addEventListener('click', nextSimilarGroup);
    exportBtn.addEventListener('click', exportImages);
    openFolderBtn.addEventListener('click', openExportFolder);
    newSessionBtn.addEventListener('click', () => showModal('新的会话', '确定要开始新的筛选会话吗？当前进度将丢失。', restartApp));
    modifyBtn.addEventListener('click', modifySelection);
    modalConfirm.addEventListener('click', executeConfirmedAction);
    modalCancel.addEventListener('click', closeModal);
    
    // 新增按钮事件监听（只保留两个按钮）
    viewPreviewBtn.addEventListener('click', showPreviewGrid);
    restartAppBtn.addEventListener('click', () => showModal('重新开始', '确定要重新开始吗？所有数据和设置都将被清除。', restartApp));
    closePreviewBtn.addEventListener('click', hidePreviewGrid);
    previewModalClose.addEventListener('click', closePreviewModal);
    previewModalPrev.addEventListener('click', showPrevPreview);
    previewModalNext.addEventListener('click', showNextPreview);
    
    // 评分系统事件
    setupRatingSystem();
    
    // 相似图片检测开关
    document.getElementById('enableSimilarity').addEventListener('change', function(e) {
        enableSimilarityDetection = e.target.checked;
    });
    
    // 主页面相似筛选开关
    similarityToggle.addEventListener('change', function(e) {
        handleSimilarityToggle(e.target.checked);
    });
    
    // 图片缩放和拖拽事件
    imageFrame.addEventListener('click', handleFrameClick);
    currentImage.addEventListener('wheel', handleImageZoom);
    currentImage.addEventListener('mousedown', startDrag);
    document.addEventListener('mousemove', dragImage);
    document.addEventListener('mouseup', stopDrag);
    
    // 键盘快捷键
    document.addEventListener('keydown', handleKeydown);
    
    // 导出进度监听
    if (window.electronAPI) {
        window.electronAPI.onExportProgress((event, progress) => {
            updateExportProgress(progress.current, progress.total);
        });
    }
    
    // 初始化预览观察器
    initPreviewObserver();
}

// 设置评分系统
function setupRatingSystem() {
    ratingStars.addEventListener('click', function(e) {
        if (e.target.classList.contains('star')) {
            const rating = parseInt(e.target.dataset.rating);
            rateCurrentImage(rating);
        }
    });
}

// 为当前图片评分
function rateCurrentImage(rating) {
    if (currentIndex < images.length) {
        imageRatings[currentIndex] = rating;
        updateRatingDisplay(rating);
        updateThumbnails();
    }
}

// 更新评分显示
function updateRatingDisplay(rating) {
    const stars = ratingStars.querySelectorAll('.star');
    stars.forEach((star, index) => {
        if (index < rating) {
            star.classList.add('active');
        } else {
            star.classList.remove('active');
        }
    });
    
    imageRatingEl.textContent = `${rating}星`;
}

// 显示加载动画
function showLoading(text = '正在加载图片，请稍候...') {
    loadingText.textContent = text;
    loadingOverlay.style.display = 'flex';
}

// 隐藏加载动画
function hideLoading() {
    loadingOverlay.style.display = 'none';
}

// 显示统一模态框
function showModal(title, message, confirmCallback, cancelCallback = null) {
    modalTitle.textContent = title;
    modalMessage.textContent = message;
    pendingAction = confirmCallback;
    pendingCancelAction = cancelCallback;
    confirmModal.style.display = 'flex';
}

// 主题切换功能
function toggleTheme() {
    isDarkMode = !isDarkMode;
    localStorage.setItem('darkMode', isDarkMode);
    applyTheme();
}

function applyTheme() {
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
        themeToggle.textContent = '☀️';
    } else {
        document.body.classList.remove('dark-mode');
        themeToggle.textContent = '🌙';
    }
}

// 处理文件选择
async function handleFileSelection() {
    try {
        showLoading('正在选择图片文件...');
        const files = await window.electronAPI.selectImages();
        
        if (files.length === 0) {
            hideLoading();
            return;
        }
        
        // 合并新选择的文件到现有图片数组
        const startIndex = images.length;
        images.push(...files);
        imageRatings.push(...new Array(files.length).fill(0));
        
        // 如果当前在筛选页面，需要更新相关状态
        if (reviewPanel.style.display === 'flex') {
            // 扩展 keptFiles 数组以包含新图片
            keptFiles.push(...new Array(files.length).fill(false));
            
            // 重新生成缩略图
            generateThumbnails();
            
            // 重新检测相似图片（如果启用）
            if (enableSimilarityDetection) {
                await detectAndUpdateSimilarity();
            }
            
            showModal('成功', `成功添加 ${files.length} 张图片`);
        }
        
        updateFileList();
        hideLoading();
        
    } catch (error) {
        console.error('选择文件失败:', error);
        hideLoading();
        showModal('错误', '选择文件失败，请重试');
    }
}

// 更新文件列表显示
function updateFileList() {
    fileList.innerHTML = '';
    
    if (images.length === 0) {
        fileList.innerHTML = '<div class="no-images">尚未选择任何图片文件</div>';
        return;
    }
    
    // 添加文件计数标题
    const countHeader = document.createElement('div');
    countHeader.className = 'file-count-header';
    countHeader.innerHTML = `<strong>已选择 ${images.length} 张图片</strong>`;
    countHeader.style.padding = '5px 0';
    countHeader.style.borderBottom = '1px solid var(--border-color)';
    countHeader.style.marginBottom = '8px';
    fileList.appendChild(countHeader);
    
    images.forEach((file, index) => {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        fileItem.innerHTML = `
            <span>${index + 1}. ${file.name}</span>
            <span class="file-size">(${formatFileSize(file.size)})</span>
        `;
        fileList.appendChild(fileItem);
    });
}
// 格式化文件大小
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// 开始筛选
async function startReview() {
    if (images.length === 0) {
        showModal('提示', '请先选择图片文件！');
        return;
    }
    // 同步相似图片检测开关状态
    const enableSimilarityCheckbox = document.getElementById('enableSimilarity');
    const similarityToggleCheckbox = document.getElementById('similarityToggle');
    
    if (enableSimilarityCheckbox && similarityToggleCheckbox) {
        similarityToggleCheckbox.checked = enableSimilarityCheckbox.checked;
        enableSimilarityDetection = enableSimilarityCheckbox.checked;
    }   
    setupPanel.style.display = 'none';
    reviewPanel.style.display = 'flex';
    reviewPanel.classList.add('fade-in');
    
    currentIndex = 0;
    keptFiles = new Array(images.length).fill(false);
    imageRatings = new Array(images.length).fill(0);
    selectedForDelete.clear();
    isDeleteMode = false;
    updateDeleteModeUI();
    
    generateThumbnails();
    updateStats();
    showCurrentImage();
    
    if (enableSimilarityDetection) {
        await detectAndUpdateSimilarity();
    } else {
        similarGroups = [];
        updateSimilarityUI();
    }
}

// 显示当前图片
function showCurrentImage() {
    if (currentIndex < images.length) {
        const imageFile = images[currentIndex];
        
        currentImagePath = imageFile.path;
        currentImage.src = `file://${imageFile.path}`;
        imageName.textContent = imageFile.name;
        imageCounter.textContent = `第 ${currentIndex + 1} 张，共 ${images.length} 张`;
        
        filePathEl.textContent = imageFile.path;
        
        const currentRating = imageRatings[currentIndex] || 0;
        updateRatingDisplay(currentRating);
        
        loadImageMetadata(imageFile);
        
        resetZoom();
        updateThumbnails();
        updateButtonStates();
        updateStats();
    }
}

// 加载图片元数据
function loadImageMetadata(imageFile) {
    resolutionEl.textContent = '-';
    fileSizeEl.textContent = formatFileSize(imageFile.size);
    captureTimeEl.textContent = '-';
    cameraModelEl.textContent = '-';
    imageRatingEl.textContent = imageRatings[currentIndex] > 0 ? `${imageRatings[currentIndex]}星` : '未评分';
    
    const img = new Image();
    img.onload = function() {
        resolutionEl.textContent = `${this.naturalWidth} × ${this.naturalHeight}`;
    };
    img.src = `file://${imageFile.path}`;
}

// 生成缩略图列表
function generateThumbnails() {
    thumbnailList.innerHTML = '';
    
    images.forEach((image, index) => {
        const thumbnailItem = document.createElement('div');
        thumbnailItem.className = 'thumbnail-item';
        thumbnailItem.dataset.index = index;
        
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'thumbnail-checkbox';
        checkbox.style.display = isDeleteMode ? 'inline-block' : 'none';
        checkbox.addEventListener('change', function() {
            if (this.checked) {
                selectedForDelete.add(index);
            } else {
                selectedForDelete.delete(index);
            }
            updateDeleteModeUI();
        });
        
        thumbnailItem.appendChild(checkbox);
        
        const nameSpan = document.createElement('div');
        nameSpan.className = 'thumbnail-name';
        nameSpan.textContent = image.name;
        
        const sizeSpan = document.createElement('span');
        sizeSpan.className = 'file-size';
        sizeSpan.textContent = formatFileSize(image.size);
        
        const statusDiv = document.createElement('div');
        statusDiv.className = 'thumbnail-status';
        
        const ratingSpan = document.createElement('span');
        ratingSpan.className = 'file-size';
        ratingSpan.style.marginLeft = '4px';
        ratingSpan.textContent = imageRatings[index] > 0 ? '★'.repeat(imageRatings[index]) : '';
        
        thumbnailItem.appendChild(nameSpan);
        thumbnailItem.appendChild(sizeSpan);
        thumbnailItem.appendChild(ratingSpan);
        thumbnailItem.appendChild(statusDiv);
        
        if (similarGroups.some(group => group.includes(index)) && enableSimilarityDetection) {
            thumbnailItem.classList.add('similarity-group');
            const badge = document.createElement('span');
            badge.className = 'similarity-badge';
            badge.textContent = '相似';
            thumbnailItem.appendChild(badge);
        }
        
        thumbnailItem.addEventListener('click', (e) => {
            if (e.target !== checkbox) {
                currentIndex = index;
                showCurrentImage();
            }
        });
        
        thumbnailList.appendChild(thumbnailItem);
    });
    
    updateThumbnails();
}

// 更新缩略图状态
function updateThumbnails() {
    const thumbnailItems = document.querySelectorAll('.thumbnail-item');
    
    thumbnailItems.forEach((item, index) => {
        const isActive = index === currentIndex;
        const isKept = keptFiles[index];
        const rating = imageRatings[index] || 0;
        
        if (isActive) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
        
        if (isKept) {
            item.classList.add('kept');
            item.querySelector('.thumbnail-status').classList.add('kept');
        } else {
            item.classList.remove('kept');
            item.querySelector('.thumbnail-status').classList.remove('kept');
        }
        
        const ratingSpan = item.querySelector('.file-size:last-child');
        if (ratingSpan) {
            ratingSpan.textContent = rating > 0 ? '★'.repeat(rating) : '';
        }
    });
}

// 更新按钮状态
function updateButtonStates() {
    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex === images.length - 1;
    
    if (keptFiles[currentIndex]) {
        keepBtn.style.display = 'none';
        unkeepBtn.style.display = 'block';
    } else {
        keepBtn.style.display = 'block';
        unkeepBtn.style.display = 'none';
    }
}

// 更新统计信息
function updateStats() {
    const keptCount = keptFiles.filter(Boolean).length;
    const totalCount = images.length;
    const remainingCount = totalCount - keptCount;
    
    document.getElementById('totalCount').textContent = totalCount;
    document.getElementById('keptCount').textContent = keptCount;
    document.getElementById('remainingCount').textContent = remainingCount;
}

// 批量操作
function batchSelectAll() {
    keptFiles.fill(true);
    updateThumbnails();
    updateButtonStates();
    updateStats();
}

function batchDeselectAll() {
    keptFiles.fill(false);
    updateThumbnails();
    updateButtonStates();
    updateStats();
}

// 切换删除模式 - 修复版本
function toggleDeleteMode() {
    isDeleteMode = !isDeleteMode;
    selectedForDelete.clear();
    updateDeleteModeUI();
    generateThumbnails();
}

// 更新删除模式UI - 修复重复按钮问题
function updateDeleteModeUI() {
    const checkboxes = document.querySelectorAll('.thumbnail-checkbox');
    checkboxes.forEach(checkbox => {
        checkbox.style.display = isDeleteMode ? 'inline-block' : 'none';
    });
    
    deleteModeBtn.classList.toggle('active', isDeleteMode);
    deleteModeBtn.textContent = isDeleteMode ? `批量删除 (${selectedForDelete.size})` : '批量删除';
    
    // 移除现有的批量删除按钮
    const existingBatchBtn = document.querySelector('.batch-delete-confirm');
    if (existingBatchBtn) {
        existingBatchBtn.remove();
    }
    
    // 只有在删除模式且有选中项时才显示确认按钮
    if (isDeleteMode && selectedForDelete.size > 0) {
        const batchDeleteConfirm = document.createElement('button');
        batchDeleteConfirm.className = 'batch-btn batch-delete-confirm';
        batchDeleteConfirm.style.background = '#e74c3c';
        batchDeleteConfirm.style.marginTop = '10px';
        batchDeleteConfirm.textContent = `确认删除 ${selectedForDelete.size} 张`;
        batchDeleteConfirm.addEventListener('click', batchDeleteImages);
        
        // 插入到批量控制按钮后面
        deleteModeBtn.parentNode.appendChild(batchDeleteConfirm);
    }
}

// 批量删除图片
function batchDeleteImages() {
    if (selectedForDelete.size === 0) {
        showModal('提示', '请先选择要删除的图片');
        return;
    }
    
    showModal('确认删除', `确定要删除选中的 ${selectedForDelete.size} 张图片吗？`, () => {
        const indicesToDelete = Array.from(selectedForDelete).sort((a, b) => b - a);
        
        indicesToDelete.forEach(index => {
            images.splice(index, 1);
            keptFiles.splice(index, 1);
            imageRatings.splice(index, 1);
        });
        
        if (enableSimilarityDetection) {
            detectAndUpdateSimilarity();
        }
        
        if (currentIndex >= images.length) {
            currentIndex = Math.max(0, images.length - 1);
        }
        
        selectedForDelete.clear();
        isDeleteMode = false;
        updateDeleteModeUI();
        
        if (images.length > 0) {
            generateThumbnails();
            showCurrentImage();
            updateStats();
        } else {
            restartApp();
        }
    });
}

// 图片点击处理
function handleFrameClick(e) {
    if (hasDragged) {
        hasDragged = false;
        return;
    }
    
    if (isZoomed) {
        resetZoom();
    } else {
        toggleZoom();
    }
}

// 图片缩放功能
function toggleZoom() {
    isZoomed = true;
    imageFrame.classList.add('zoomed');
    currentImage.style.cursor = 'grab';
}

function resetZoom() {
    isZoomed = false;
    currentScale = 1;
    translateX = 0;
    translateY = 0;
    imageFrame.classList.remove('zoomed');
    currentImage.style.transform = 'scale(1) translate(0, 0)';
    currentImage.style.cursor = 'pointer';
    currentImage.classList.remove('dragging');
}

function handleImageZoom(e) {
    if (!isZoomed) return;
    
    e.preventDefault();
    
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    currentScale = Math.max(0.5, Math.min(3, currentScale + delta));
    updateImageTransform();
}

// 图片拖拽功能
function startDrag(e) {
    if (!isZoomed) return;
    
    e.preventDefault();
    isDragging = true;
    hasDragged = false;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    startX = e.clientX - translateX;
    startY = e.clientY - translateY;
    currentImage.classList.add('dragging');
    currentImage.style.cursor = 'grabbing';
}

function dragImage(e) {
    if (!isDragging) return;
    
    const deltaX = Math.abs(e.clientX - dragStartX);
    const deltaY = Math.abs(e.clientY - dragStartY);
    
    if (deltaX > 5 || deltaY > 5) {
        hasDragged = true;
    }
    
    translateX = e.clientX - startX;
    translateY = e.clientY - startY;
    updateImageTransform();
}

function stopDrag() {
    if (!isDragging) return;
    
    isDragging = false;
    currentImage.classList.remove('dragging');
    if (isZoomed) {
        currentImage.style.cursor = 'grab';
    }
}

function updateImageTransform() {
    currentImage.style.transform = `scale(${currentScale}) translate(${translateX}px, ${translateY}px)`;
}

// 确认对话框
let pendingAction = null;
let pendingCancelAction = null;

function executeConfirmedAction() {
    if (pendingAction) {
        pendingAction();
    }
    closeModal();
}

function closeModal() {
    if (pendingCancelAction) {
        pendingCancelAction();
    }
    confirmModal.style.display = 'none';
    pendingAction = null;
    pendingCancelAction = null;
}

// 键盘快捷键
function handleKeydown(e) {
    // 主筛选页面快捷键
    if (reviewPanel.style.display === 'flex') {
        switch(e.key.toLowerCase()) {
            case 'q':
                if (isZoomed) resetZoom();
                else toggleZoom();
                break;
            case 'a':
                if (!prevBtn.disabled) prevImage();
                break;
            case 's':
                if (keepBtn.style.display !== 'none') keepImage();
                else unkeepImage();
                break;
            case 'd':
                if (!nextBtn.disabled) nextImage();
                break;
            case 'f':
                showModal('完成筛选', '确定要完成筛选吗？', finishReview);
                break;
            case 'escape':
                if (isZoomed) resetZoom();
                if (isDeleteMode) {
                    isDeleteMode = false;
                    updateDeleteModeUI();
                }
                break;
        }
    }
    
    // 相似图片对比页面快捷键
    if (comparisonPanel.style.display === 'flex') {
        switch(e.key.toLowerCase()) {
            case 'a':
                if (!prevGroupBtn.disabled) prevSimilarGroup();
                break;
            case 'd':
                if (!nextGroupBtn.disabled) nextSimilarGroup();
                break;
            case 'e':
                // 保留左侧图片 (两张对比时)
                const keepLeftBtn = document.getElementById('keepLeftBtn');
                if (keepLeftBtn) keepLeftBtn.click();
                break;
            case 'r':
                // 保留右侧图片 (两张对比时)
                const keepRightBtn = document.getElementById('keepRightBtn');
                if (keepRightBtn) keepRightBtn.click();
                break;
            case 't':
                // 都保留 (两张对比时)
                const keepBothBtn = document.getElementById('keepBothBtn');
                if (keepBothBtn) keepBothBtn.click();
                break;
            case 'y':
                // 都不保留 (两张对比时)
                const keepNoneBtn = document.getElementById('keepNoneBtn');
                if (keepNoneBtn) keepNoneBtn.click();
                break;
            case 'escape':
                exitComparisonMode();
                break;
            case 'q':
                // 在多图对比页面，为当前预览图片添加缩放功能
                const previewImage = document.querySelector('.comparison-preview-image .current-image');
                const previewFrame = document.querySelector('.comparison-preview-image .image-frame');
                if (previewImage && previewFrame) {
                    if (previewFrame.classList.contains('zoomed')) {
                        // 重置缩放逻辑
                        previewImage.style.transform = 'scale(1) translate(0, 0)';
                        previewFrame.classList.remove('zoomed');
                        previewImage.style.cursor = 'pointer';
                    } else {
                        // 进入缩放模式
                        previewFrame.classList.add('zoomed');
                        previewImage.style.cursor = 'grab';
                    }
                }
                break;
        }
    }
}

// 图片导航
function prevImage() {
    if (currentIndex > 0) {
        currentIndex--;
        showCurrentImage();
    }
}

function nextImage() {
    if (currentIndex < images.length - 1) {
        currentIndex++;
        showCurrentImage();
    }
}

// 保留/取消保留
function keepImage() {
    keptFiles[currentIndex] = true;
    updateThumbnails();
    updateButtonStates();
    updateStats();
}

function unkeepImage() {
    keptFiles[currentIndex] = false;
    updateThumbnails();
    updateButtonStates();
    updateStats();
}

// 添加图片
async function handleAddImages() {
    try {
        const newFiles = await window.electronAPI.selectImages();
        
        if (newFiles.length === 0) return;
        
        const startIndex = images.length;
        images.push(...newFiles);
        keptFiles.push(...new Array(newFiles.length).fill(false));
        imageRatings.push(...new Array(newFiles.length).fill(0));
        
        generateThumbnails();
        currentIndex = startIndex;
        showCurrentImage();
        
        if (enableSimilarityDetection) {
            detectAndUpdateSimilarity();
        }
        
        showModal('成功', `成功添加 ${newFiles.length} 张图片`);
    } catch (error) {
        console.error('添加图片失败:', error);
        showModal('错误', '添加图片失败，请重试');
    }
}

// 完成筛选
function finishReview() {
    showResults();
}

// 显示结果 - 修复版本，添加新功能
function showResults() {
    reviewPanel.style.display = 'none';
    resultsPanel.style.display = 'block';
    resultsPanel.classList.add('fade-in');
    
    const keptCount = keptFiles.filter(Boolean).length;
    
    totalImagesEl.textContent = images.length;
    keptImagesEl.textContent = keptCount;
    skippedImagesEl.textContent = images.length - keptCount;
    
    // 重置导出状态
    resetExportState();
    
    // 隐藏预览网格
    hidePreviewGrid();
    
    // 准备预览图片数据
    previewImages = images
        .map((img, index) => ({
            ...img,
            index: index,
            keep: keptFiles[index],
            rating: imageRatings[index] || 0
        }))
        .filter(img => img.keep);
    
    // 添加评分统计
    const ratedImages = images.filter((img, index) => keptFiles[index] && imageRatings[index] > 0).length;
    const ratingStats = document.createElement('div');
    ratingStats.className = 'rating-status';
    ratingStats.innerHTML = `
        <p><strong>评分统计：</strong></p>
        <p>已评分的图片：${ratedImages} 张</p>
        <p>未评分的图片：${keptCount - ratedImages} 张</p>
        <p>导出时将${includeRatings.checked ? '会' : '不会'}写入评分到EXIF</p>
    `;
    
    // 插入到统计信息后面
    document.querySelector('.results-stats').parentNode.insertBefore(ratingStats, document.querySelector('.results-stats').nextSibling);
}
// 重置导出状态 - 修复BUG
function resetExportState() {
    exportProgress.style.display = 'none';
    exportResult.style.display = 'none';
    exportBtn.disabled = false;
    progressFill.style.width = '0%';
    progressText.textContent = '准备导出...';
}

// 导出图片 - 修复状态管理BUG
async function exportImages() {
    const keptCount = keptFiles.filter(Boolean).length;
    
    if (keptCount === 0) {
        showModal('提示', '没有保留的图片可导出！');
        return;
    }
    
    const keptImages = images
        .map((img, index) => ({
            ...img,
            rating: imageRatings[index] || 0,
            keep: keptFiles[index]
        }))
        .filter(img => img.keep);
    
    const settings = {
        namingRule: namingRule.value,
        includeRatings: includeRatings.checked
    };
    
    try {
        // 显示导出进度
        exportProgress.style.display = 'block';
        exportResult.style.display = 'none';
        progressFill.style.width = '0%';
        progressText.textContent = '准备导出...';
        exportBtn.disabled = true;
        
        const result = await window.electronAPI.exportImages({
            images: keptImages,
            settings
        });
        
        // 无论成功还是取消，都要重置UI状态
        resetExportState();
        
if (result.success) {
    // 显示导出成功
    exportResult.style.display = 'block';
    
    let message = `导出完成！成功导出 ${result.exportedCount}/${result.totalCount} 张图片到：${result.path}`;
    
    // 如果启用了评分写入，显示相关信息
    if (settings.includeRatings) {
        const ratedImages = keptImages.filter(img => img.rating > 0).length;
        message += `\n\n评分写入情况：`;
        message += `\n• 已评分的图片：${ratedImages} 张`;
        message += `\n• 已尝试写入EXIF评分数据`;
        message += `\n• 建议使用专业图片查看器验证评分`;
        
        if (result.errors && result.errors.length > 0) {
            message += `\n• 注意：${result.errors.length} 张图片评分写入可能失败`;
        }
    }
    
    exportMessage.textContent = message;
    
    // 保存导出路径用于打开文件夹
    currentExportPath = result.path;
    
    if (result.errors && result.errors.length > 0) {
        console.warn('部分图片导出失败:', result.errors);
    }
} else {
    // 导出失败或取消
    if (result.error === '用户取消操作') {
        // 用户取消，不显示错误提示
        console.log('用户取消了导出操作');
    } else {
        showModal('导出失败', result.error || '导出过程中发生未知错误');
    }
}
        
    } catch (error) {
        console.error('导出失败:', error);
        // 确保在异常情况下也重置UI状态
        resetExportState();
        showModal('导出失败', '导出过程中发生错误，请重试');
    }
}

// 更新导出进度
function updateExportProgress(current, total) {
    const percent = Math.round((current / total) * 100);
    progressFill.style.width = `${percent}%`;
    progressText.textContent = `正在导出图片 ${current}/${total} (${percent}%)`;
}

// 打开导出文件夹
async function openExportFolder() {
    if (currentExportPath) {
        const result = await window.electronAPI.openFolder(currentExportPath);
        if (!result.success) {
            showModal('错误', '无法打开文件夹：' + result.error);
        }
    }
}

// 重新修改选择
function modifySelection() {
    resultsPanel.style.display = 'none';
    reviewPanel.style.display = 'flex';
    
    currentIndex = 0;
    showCurrentImage();
}

// 重新开始
function restartApp() {
    resultsPanel.style.display = 'none';
    comparisonPanel.style.display = 'none';
    setupPanel.style.display = 'block';
    
    images = [];
    currentIndex = 0;
    keptFiles = [];
    imageRatings = [];
    similarGroups = [];
    currentGroupIndex = -1;
    selectedForDelete.clear();
    isDeleteMode = false;
    batchDeleteBtn = null;
    previewImages = [];
    
    fileList.innerHTML = '<div class="no-images">尚未选择任何图片文件</div>';
    resetExportState();
    similarityControls.style.display = 'none';
    hidePreviewGrid();
    
    document.getElementById('enableSimilarity').checked = false;
    similarityToggle.checked = false;
    enableSimilarityDetection = false;
}

// 相似图片检测功能
async function detectAndUpdateSimilarity() {
    if (!enableSimilarityDetection) return;
    
    showLoading('正在分析图片相似度，这可能需要一些时间...');
    similarGroups = await detectSimilarImages();
    updateSimilarityUI();
    hideLoading();
}

// 处理相似筛选开关
async function handleSimilarityToggle(enabled) {
    enableSimilarityDetection = enabled;
    // 同步设置页面的开关状态
    const enableSimilarityCheckbox = document.getElementById('enableSimilarity');
    if (enableSimilarityCheckbox) {
        enableSimilarityCheckbox.checked = enabled;
    }
    
    if (enabled) {
        await detectAndUpdateSimilarity();
    } else {
        similarityControls.style.display = 'none';
        
        const similarityBadges = document.querySelectorAll('.similarity-badge');
        similarityBadges.forEach(badge => badge.remove());
        
        const similarityItems = document.querySelectorAll('.similarity-group');
        similarityItems.forEach(item => item.classList.remove('similarity-group'));
    }
}

// 检测相似图片
async function detectSimilarImages() {
    console.log('开始极简相似度检测...');
    const groups = [];
    const imageHashes = [];
    const usedIndices = new Set();
    
    for (let i = 0; i < images.length; i++) {
        const hash = await generateSimpleHash(images[i]);
        imageHashes.push({ index: i, hash: hash });
        
        if (i % 5 === 0) {
            loadingText.textContent = `正在分析图片特征: ${i + 1}/${images.length}`;
            await new Promise(resolve => setTimeout(resolve, 0));
        }
    }
    
    for (let i = 0; i < imageHashes.length; i++) {
        // 如果这个图片已经被分组，跳过
        if (usedIndices.has(i)) continue;
        
        const group = [i];
        
        for (let j = i + 1; j < imageHashes.length; j++) {
            // 如果这个图片已经被分组，跳过
            if (usedIndices.has(j)) continue;
            
            if (!isSimilarSize(images[i], images[j])) continue;
            
            const similarity = compareHashes(imageHashes[i].hash, imageHashes[j].hash);
            
            // 降低相似度阈值，从 0.95 降到 0.9
            if (similarity > 0.9) {
                group.push(j);
            }
        }
        
        if (group.length > 1) {
            groups.push(group);
            // 标记这些图片已被分组
            group.forEach(index => usedIndices.add(index));
        }
    }
    
    console.log(`检测完成：找到 ${groups.length} 组相似图片`);
    return groups;
}

// 生成极简哈希
async function generateSimpleHash(file) {
    return new Promise((resolve) => {
        const img = new Image();
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        img.onload = function() {
            canvas.width = 8;
            canvas.height = 8;
            ctx.drawImage(img, 0, 0, 8, 8);
            
            const imageData = ctx.getImageData(0, 0, 8, 8);
            const pixels = imageData.data;
            
            let totalBrightness = 0;
            for (let i = 0; i < pixels.length; i += 4) {
                totalBrightness += (pixels[i] + pixels[i+1] + pixels[i+2]) / 3;
            }
            const averageBrightness = totalBrightness / (pixels.length / 4);
            
            let hash = '';
            for (let i = 0; i < pixels.length; i += 4) {
                const brightness = (pixels[i] + pixels[i+1] + pixels[i+2]) / 3;
                hash += brightness > averageBrightness ? '1' : '0';
            }
            
            resolve(hash);
        };
        
        img.onerror = () => resolve('0'.repeat(64));
        img.src = `file://${file.path}`;
    });
}

// 比较哈希相似度
function compareHashes(hash1, hash2) {
    if (hash1.length !== hash2.length) return 0;
    
    let distance = 0;
    for (let i = 0; i < hash1.length; i++) {
        if (hash1[i] !== hash2[i]) {
            distance++;
        }
    }
    return 1 - (distance / hash1.length);
}

// 检查尺寸相似性
function isSimilarSize(file1, file2) {
    const sizeRatio = Math.max(file1.size, file2.size) / Math.min(file1.size, file2.size);
    return sizeRatio < 3;
}

// 更新相似图片UI
function updateSimilarityUI() {
    if (similarGroups.length > 0 && enableSimilarityDetection) {
        similarityControls.style.display = 'block';
        
        const thumbnailItems = document.querySelectorAll('.thumbnail-item');
        similarGroups.forEach(group => {
            group.forEach(imgIndex => {
                if (thumbnailItems[imgIndex]) {
                    thumbnailItems[imgIndex].classList.add('similarity-group');
                    if (!thumbnailItems[imgIndex].querySelector('.similarity-badge')) {
                        const badge = document.createElement('span');
                        badge.className = 'similarity-badge';
                        badge.textContent = '相似';
                        thumbnailItems[imgIndex].appendChild(badge);
                    }
                }
            });
        });
    } else {
        similarityControls.style.display = 'none';
    }
}

// 相似图片对比功能
function enterComparisonMode() {
    if (similarGroups.length === 0) {
        showModal('提示', '未检测到相似图片组');
        return;
    }
    
    reviewPanel.style.display = 'none';
    comparisonPanel.style.display = 'flex';
    comparisonPanel.classList.add('fade-in');
    
    currentGroupIndex = 0;
    showSimilarGroup(currentGroupIndex);
}

// 退出相似图片对比模式
function exitComparisonMode() {
    comparisonPanel.style.display = 'none';
    reviewPanel.style.display = 'flex';
    updateThumbnails();
    updateStats();
}

// 显示相似图片组 - 添加动画效果
function showSimilarGroup(groupIndex) {
    if (groupIndex < 0 || groupIndex >= similarGroups.length) return;
    
    // 添加切换动画
    comparisonLayout.style.opacity = '0';
    
    setTimeout(() => {
        currentGroupIndex = groupIndex;
        const group = similarGroups[groupIndex];
        
        groupCounter.textContent = `第 ${groupIndex + 1} 组，共 ${similarGroups.length} 组`;
        
        comparisonLayout.innerHTML = '';
        
        try {
            if (group.length === 2) {
                renderTwoImageComparison(group);
            } else {
                renderMultiImageComparison(group);
            }
        } catch (error) {
            console.error('渲染对比布局失败:', error);
            showComparisonErrorFallback(group);
        }
        
        prevGroupBtn.disabled = groupIndex === 0;
        nextGroupBtn.disabled = groupIndex === similarGroups.length - 1;
        
        // 恢复显示
        comparisonLayout.style.opacity = '1';
    }, 150);
}

// 渲染两张图片对比布局 - 增强版
function renderTwoImageComparison(group) {
    const layout = document.createElement('div');
    layout.className = 'two-image-comparison';
    
    const imagesContainer = document.createElement('div');
    imagesContainer.className = 'comparison-images';
    
    const leftFrame = createEnhancedComparisonFrame(group[0], 'left');
    const rightFrame = createEnhancedComparisonFrame(group[1], 'right');
    
    imagesContainer.appendChild(leftFrame);
    imagesContainer.appendChild(rightFrame);
    
    const actions = document.createElement('div');
    actions.className = 'comparison-actions';
    actions.innerHTML = `
        <button class="comparison-action-btn keep-left" id="keepLeftBtn">保留左侧 (E)</button>
        <button class="comparison-action-btn keep-right" id="keepRightBtn">保留右侧 (R)</button>
        <button class="comparison-action-btn keep-both" id="keepBothBtn">都保留 (T)</button>
        <button class="comparison-action-btn keep-none" id="keepNoneBtn">都不保留 (Y)</button>
    `;
    
    layout.appendChild(imagesContainer);
    layout.appendChild(actions);
    
    layout.appendChild(imagesContainer);
    layout.appendChild(actions);
    
    comparisonLayout.appendChild(layout);
    
    document.getElementById('keepLeftBtn').addEventListener('click', () => handleTwoImageDecision(group, 'left'));
    document.getElementById('keepRightBtn').addEventListener('click', () => handleTwoImageDecision(group, 'right'));
    document.getElementById('keepBothBtn').addEventListener('click', () => handleTwoImageDecision(group, 'both'));
    document.getElementById('keepNoneBtn').addEventListener('click', () => handleTwoImageDecision(group, 'none'));
}

// 创建增强的对比框架 - 包含完整EXIF信息和评分
function createEnhancedComparisonFrame(imgIndex, side) {
    const frame = document.createElement('div');
    frame.className = 'comparison-frame';
    
    const imageInfo = images[imgIndex];
    const rating = imageRatings[imgIndex] || 0;
    
    frame.innerHTML = `
        <div class="comparison-image-container image-frame" id="${side}ImageContainer" style="width: 100%; height: 100%;">
            <img class="comparison-image current-image" id="${side}ComparisonImage" 
                 src="file://${imageInfo.path}" 
                 alt="${imageInfo.name}"
                 data-index="${imgIndex}"
                 style="max-width: 100%; max-height: 100%; object-fit: contain; cursor: pointer;">
        </div>
        <div class="comparison-meta enhanced-meta">
            <div class="meta-row">
                <span class="meta-label">文件名:</span>
                <span class="meta-value">${imageInfo.name}</span>
            </div>
            <div class="meta-row">
                <span class="meta-label">文件大小:</span>
                <span class="meta-value">${formatFileSize(imageInfo.size)}</span>
            </div>
            <div class="meta-row">
                <span class="meta-label">评分:</span>
                <div class="rating-container">
                    <div class="rating-stars comparison-rating-stars" data-side="${side}">
                        <span class="star" data-rating="1">★</span>
                        <span class="star" data-rating="2">★</span>
                        <span class="star" data-rating="3">★</span>
                        <span class="star" data-rating="4">★</span>
                        <span class="star" data-rating="5">★</span>
                    </div>
                    <span class="meta-value comparison-rating-value">${rating > 0 ? rating + '星' : '未评分'}</span>
                </div>
            </div>
        </div>
    `;
    
    // 初始化评分显示
    const stars = frame.querySelectorAll('.star');
    stars.forEach((star, index) => {
        if (index < rating) {
            star.classList.add('active');
        }
    });
    
    // 绑定评分事件
    const ratingStars = frame.querySelector('.comparison-rating-stars');
    ratingStars.addEventListener('click', function(e) {
        if (e.target.classList.contains('star')) {
            const newRating = parseInt(e.target.dataset.rating);
            const imgIndex = parseInt(frame.querySelector('.comparison-image').dataset.index);
            rateComparisonImage(imgIndex, newRating, side);
        }
    });
    
    // 绑定图片缩放事件
    const imageContainer = frame.querySelector('.comparison-image-container');
    const image = frame.querySelector('.comparison-image');
    
    setupComparisonImageZoom(imageContainer, image, side);
    
    return frame;
}

// 对比页面图片评分
function rateComparisonImage(imgIndex, rating, side) {
    imageRatings[imgIndex] = rating;
    
    // 更新星星显示
    const stars = document.querySelectorAll(`[data-side="${side}"] .star`);
    stars.forEach((star, index) => {
        if (index < rating) {
            star.classList.add('active');
        } else {
            star.classList.remove('active');
        }
    });
    
    // 更新评分文本
    const ratingValue = document.querySelector(`[data-side="${side}"]`).parentNode.querySelector('.comparison-rating-value');
    ratingValue.textContent = `${rating}星`;
    
    // 同时更新主界面的缩略图显示
    updateThumbnails();
}

// 设置对比页面图片缩放功能
function setupComparisonImageZoom(container, image, side) {
    // 直接使用统一的放大功能
    setupImageZoom(container, image);
}// 处理两张图片的决策
function handleTwoImageDecision(group, decision) {
    switch (decision) {
        case 'left':
            keptFiles[group[0]] = true;
            keptFiles[group[1]] = false;
            break;
        case 'right':
            keptFiles[group[0]] = false;
            keptFiles[group[1]] = true;
            break;
        case 'both':
            keptFiles[group[0]] = true;
            keptFiles[group[1]] = true;
            break;
        case 'none':
            keptFiles[group[0]] = false;
            keptFiles[group[1]] = false;
            break;
    }
    
    if (currentGroupIndex < similarGroups.length - 1) {
        nextSimilarGroup();
    } else {
        exitComparisonMode();
    }
}

// 渲染多张图片对比布局
function renderMultiImageComparison(group) {
    const layout = document.createElement('div');
    layout.className = 'comparison-layout';
    
    const list = createComparisonList(group);
    const preview = createComparisonPreview();
    
    layout.appendChild(list);
    layout.appendChild(preview);
    
    comparisonLayout.appendChild(layout);
    
    if (group.length > 0) {
        showComparisonPreview(group[0]);
    }
    
    document.getElementById('comparisonApplyBtn').addEventListener('click', () => applyMultiImageSelection(group));
}

// 创建对比列表
function createComparisonList(group) {
    const list = document.createElement('div');
    list.className = 'comparison-list';
    list.innerHTML = '<h4>相似图片列表</h4>';
    
    group.forEach((imgIndex, index) => {
        const listItem = document.createElement('div');
        listItem.className = `comparison-list-item ${index === 0 ? 'active' : ''}`;
        
        listItem.innerHTML = `
            <input type="checkbox" class="comparison-list-checkbox" ${keptFiles[imgIndex] ? 'checked' : ''} data-index="${imgIndex}">
            <img class="comparison-list-preview" src="file://${images[imgIndex].path}" alt="${images[imgIndex].name}">
            <div class="comparison-list-info">
                <div><strong>${images[imgIndex].name}</strong></div>
                <div>${formatFileSize(images[imgIndex].size)}</div>
                <div>${imageRatings[imgIndex] > 0 ? '★'.repeat(imageRatings[imgIndex]) : '未评分'}</div>
            </div>
        `;
        
        listItem.addEventListener('click', (e) => {
            if (e.target.type !== 'checkbox') {
                document.querySelectorAll('.comparison-list-item').forEach(item => {
                    item.classList.remove('active');
                });
                listItem.classList.add('active');
                
                showComparisonPreview(imgIndex);
            }
        });
        
        list.appendChild(listItem);
    });
    
    return list;
}

// 创建对比预览区域
function createComparisonPreview() {
    const preview = document.createElement('div');
    preview.className = 'comparison-preview';
    preview.innerHTML = `
        <div class="comparison-preview-image" id="comparisonPreviewImage">
            <div class="no-images">请从左侧选择图片</div>
        </div>
        <div class="comparison-preview-meta" id="comparisonPreviewMeta">
            <div class="no-images">图片信息将在此显示</div>
        </div>
        <button class="comparison-apply-btn" id="comparisonApplyBtn">保留勾选并继续</button>
    `;
    
    return preview;
}

// 显示对比预览
function showComparisonPreview(imgIndex) {
    const previewImage = document.getElementById('comparisonPreviewImage');
    const previewMeta = document.getElementById('comparisonPreviewMeta');
    
    previewImage.innerHTML = `
        <div class="image-frame" style="width: 100%; height: 100%;">
            <img src="file://${images[imgIndex].path}" 
                 alt="${images[imgIndex].name}" 
                 style="max-width: 100%; max-height: 100%; object-fit: contain; cursor: pointer;"
                 class="current-image">
        </div>
    `;
    
    previewMeta.innerHTML = `
        <div><strong>文件名:</strong> ${images[imgIndex].name}</div>
        <div><strong>文件大小:</strong> ${formatFileSize(images[imgIndex].size)}</div>
        <div><strong>评分:</strong> ${imageRatings[imgIndex] > 0 ? '★'.repeat(imageRatings[imgIndex]) : '未评分'}</div>
        <div><strong>当前状态:</strong> ${keptFiles[imgIndex] ? '已保留' : '未保留'}</div>
    `;
    
    // 为预览图片添加放大功能
    const imageFrame = previewImage.querySelector('.image-frame');
    const image = previewImage.querySelector('.current-image');
    setupImageZoom(imageFrame, image);
}
// 统一的图片缩放功能
function setupImageZoom(frame, image) {
    let isZoomed = false;
    let currentScale = 1;
    let isDragging = false;
    let startX, startY, translateX = 0, translateY = 0;
    let dragStartX, dragStartY;
    let hasDragged = false;
    
    frame.addEventListener('click', function(e) {
        if (hasDragged) {
            hasDragged = false;
            return;
        }
        
        if (isZoomed) {
            resetZoom();
        } else {
            toggleZoom();
        }
    });
    
    image.addEventListener('wheel', function(e) {
        if (!isZoomed) return;
        
        e.preventDefault();
        const delta = e.deltaY > 0 ? -0.1 : 0.1;
        currentScale = Math.max(0.5, Math.min(3, currentScale + delta));
        updateImageTransform();
    });
    
    image.addEventListener('mousedown', function(e) {
        if (!isZoomed) return;
        
        e.preventDefault();
        isDragging = true;
        hasDragged = false;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        startX = e.clientX - translateX;
        startY = e.clientY - translateY;
        image.classList.add('dragging');
        image.style.cursor = 'grabbing';
    });
    
    function updateImageTransform() {
        image.style.transform = `scale(${currentScale}) translate(${translateX}px, ${translateY}px)`;
    }
    
    function toggleZoom() {
        isZoomed = true;
        frame.classList.add('zoomed');
        image.style.cursor = 'grab';
    }
    
    function resetZoom() {
        isZoomed = false;
        currentScale = 1;
        translateX = 0;
        translateY = 0;
        frame.classList.remove('zoomed');
        image.style.transform = 'scale(1) translate(0, 0)';
        image.style.cursor = 'pointer';
        image.classList.remove('dragging');
    }
    
    document.addEventListener('mousemove', function(e) {
        if (!isDragging) return;
        
        const deltaX = Math.abs(e.clientX - dragStartX);
        const deltaY = Math.abs(e.clientY - dragStartY);
        
        if (deltaX > 5 || deltaY > 5) {
            hasDragged = true;
        }
        
        translateX = e.clientX - startX;
        translateY = e.clientY - startY;
        updateImageTransform();
    });
    
    document.addEventListener('mouseup', function() {
        if (!isDragging) return;
        
        isDragging = false;
        image.classList.remove('dragging');
        if (isZoomed) {
            image.style.cursor = 'grab';
        }
    });
    
    // ESC键退出缩放
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && isZoomed) {
            resetZoom();
        }
    });
}

// 应用多张图片选择
function applyMultiImageSelection(group) {
    const checkboxes = document.querySelectorAll('.comparison-list-checkbox');
    checkboxes.forEach(checkbox => {
        const imgIndex = parseInt(checkbox.dataset.index);
        keptFiles[imgIndex] = checkbox.checked;
    });
    
    if (currentGroupIndex < similarGroups.length - 1) {
        nextSimilarGroup();
    } else {
        exitComparisonMode();
    }
}

// 相似组导航
function prevSimilarGroup() {
    if (currentGroupIndex > 0) {
        showSimilarGroup(currentGroupIndex - 1);
    }
}

function nextSimilarGroup() {
    if (currentGroupIndex < similarGroups.length - 1) {
        showSimilarGroup(currentGroupIndex + 1);
    }
}

// 显示对比错误降级界面
function showComparisonErrorFallback(group) {
    comparisonLayout.innerHTML = `
        <div class="error-state">
            <h4>对比视图加载失败</h4>
            <p>无法加载图片对比视图，请尝试简化视图或返回图片筛选。</p>
            <div>
                <button class="action-btn" onclick="loadSimpleComparison(${JSON.stringify(group)})">
                    尝试简化视图
                </button>
                <button class="action-btn" onclick="exitComparisonMode()">
                    返回图片筛选
                </button>
            </div>
        </div>
    `;
}

// 简化对比视图
function loadSimpleComparison(group) {
    comparisonLayout.innerHTML = '';
    
    const simpleView = document.createElement('div');
    simpleView.className = 'simple-comparison';
    simpleView.innerHTML = `
        <h4>简化对比视图</h4>
        <div class="comparison-list" id="simpleComparisonList"></div>
        <div style="margin-top: 20px;">
            <button class="action-btn" onclick="applyAllSelection()">全选</button>
            <button class="action-btn" onclick="applyNoneSelection()">全不选</button>
            <button class="action-btn" onclick="exitComparisonMode()" style="background: var(--button-success);">
                应用选择并返回
            </button>
        </div>
    `;
    
    comparisonLayout.appendChild(simpleView);
    
    const list = document.getElementById('simpleComparisonList');
    group.forEach(imgIndex => {
        const item = document.createElement('div');
        item.className = 'comparison-list-item';
        item.innerHTML = `
            <input type="checkbox" class="comparison-list-checkbox" ${keptFiles[imgIndex] ? 'checked' : ''} data-index="${imgIndex}">
            <img class="comparison-list-preview" src="file://${images[imgIndex].path}" alt="${images[imgIndex].name}">
            <div class="comparison-list-info">
                <div><strong>${images[imgIndex].name}</strong></div>
                <div>${formatFileSize(images[imgIndex].size)}</div>
            </div>
        `;
        list.appendChild(item);
    });
}

// 全选
function applyAllSelection() {
    const checkboxes = document.querySelectorAll('.comparison-list-checkbox');
    checkboxes.forEach(checkbox => {
        checkbox.checked = true;
    });
}

// 全不选
function applyNoneSelection() {
    const checkboxes = document.querySelectorAll('.comparison-list-checkbox');
    checkboxes.forEach(checkbox => {
        checkbox.checked = false;
    });
}

// ==================== 新增预览功能 ====================

// 初始化预览观察器
function initPreviewObserver() {
    if ('IntersectionObserver' in window) {
        previewObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    const src = img.getAttribute('data-src');
                    if (src) {
                        img.src = src;
                        img.removeAttribute('data-src');
                        img.classList.remove('preview-loading');
                        previewObserver.unobserve(img);
                    }
                }
            });
        }, {
            rootMargin: '50px 0px',
            threshold: 0.1
        });
    }
}

// 显示预览图网格
function showPreviewGrid() {
    if (previewImages.length === 0) {
        showModal('提示', '没有已保留的图片可预览');
        return;
    }
    
    previewGridContainer.style.display = 'block';
    previewGrid.innerHTML = '';
    
    // 重置当前预览索引
    currentPreviewIndex = 0;
    
    // 分批加载预览图
    loadPreviewBatch(0);
}

// 加载预览图批次
function loadPreviewBatch(startIndex) {
    if (isLoadingPreview) return;
    
    isLoadingPreview = true;
    const batchSize = 12; // 每批加载12张
    const endIndex = Math.min(startIndex + batchSize, previewImages.length);
    
    for (let i = startIndex; i < endIndex; i++) {
        const previewItem = createPreviewItem(previewImages[i], i);
        previewGrid.appendChild(previewItem);
        
        // 使用观察器懒加载图片
        const img = previewItem.querySelector('.preview-image');
        if (previewObserver && img.getAttribute('data-src')) {
            previewObserver.observe(img);
        }
    }
    
    isLoadingPreview = false;
    
    // 如果还有更多图片，继续加载
    if (endIndex < previewImages.length) {
        setTimeout(() => {
            loadPreviewBatch(endIndex);
        }, 100);
    }
}

// 创建预览图项
function createPreviewItem(imageData, index) {
    const previewItem = document.createElement('div');
    previewItem.className = 'preview-item';
    previewItem.setAttribute('data-index', index);
    
    previewItem.innerHTML = `
        <img class="preview-image preview-loading" 
             data-src="file://${imageData.path}" 
             alt="${imageData.name}"
             onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIwIiBoZWlnaHQ9IjEyMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRlMWU2Ii8+CiAgPHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxMiIgZmlsbD0iIzY2NjY2NiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkltYWdlIEVycm9yPC90ZXh0Pgo8L3N2Zz4='">
        <div class="preview-overlay">
            <div>${imageData.name}</div>
            <div>${imageData.rating > 0 ? '★'.repeat(imageData.rating) : '未评分'}</div>
        </div>
    `;
    
    // 点击预览图放大
    previewItem.addEventListener('click', () => {
        openPreviewModal(index);
    });
    
    return previewItem;
}

// 打开预览模态框
function openPreviewModal(index) {
    currentPreviewIndex = index;
    const imageData = previewImages[index];
    
    previewModalImage.src = `file://${imageData.path}`;
    previewModalInfo.innerHTML = `
        <div>${imageData.name}</div>
        <div>${formatFileSize(imageData.size)} | 评分: ${imageData.rating > 0 ? '★'.repeat(imageData.rating) : '未评分'}</div>
        <div>${index + 1} / ${previewImages.length}</div>
    `;
    
    previewModal.style.display = 'flex';
    
    // 更新导航按钮状态
    previewModalPrev.style.display = index > 0 ? 'flex' : 'none';
    previewModalNext.style.display = index < previewImages.length - 1 ? 'flex' : 'none';
}

// 关闭预览模态框
function closePreviewModal() {
    previewModal.style.display = 'none';
    previewModalImage.src = '';
}

// 显示上一张预览图
function showPrevPreview() {
    if (currentPreviewIndex > 0) {
        openPreviewModal(currentPreviewIndex - 1);
    }
}

// 显示下一张预览图
function showNextPreview() {
    if (currentPreviewIndex < previewImages.length - 1) {
        openPreviewModal(currentPreviewIndex + 1);
    }
}

// 隐藏预览网格
function hidePreviewGrid() {
    previewGridContainer.style.display = 'none';
    previewGrid.innerHTML = '';
}

// 初始化应用
document.addEventListener('DOMContentLoaded', init);

// 错误处理
window.addEventListener('error', function(e) {
    console.error('应用程序错误:', e.error);
});

window.addEventListener('unhandledrejection', function(e) {
    console.error('未处理的Promise拒绝:', e.reason);
});
// 添加点击图片区域关闭功能
previewModal.addEventListener('click', function(e) {
    // 如果点击的是模态框背景（不是图片或按钮）
    if (e.target === previewModal) {
        closePreviewModal();
    }
});