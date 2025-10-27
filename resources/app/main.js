const { app, BrowserWindow, dialog, ipcMain, shell } = require('electron');
const path = require('path');
const fs = require('fs').promises;
const piexif = require('piexifjs');

function createWindow() {
  const win = new BrowserWindow({
    width: 1600,
    height: 1000,
    minWidth: 1200,
    minHeight: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: false
    },
    icon: path.join(__dirname, 'assets', 'icon.png'),
    title: 'ChengKu Image Sorter'
  });

  win.loadFile('index.html');
  
  // 开发时打开开发者工具
  if (process.env.NODE_ENV === 'development') {
    win.webContents.openDevTools();
  }
}

// 文件选择对话框
ipcMain.handle('select-images', async () => {
  const result = await dialog.showOpenDialog({
    title: '选择图片文件',
    properties: ['openFile', 'multiSelections'],
    filters: [
      { 
        name: '图片文件', 
        extensions: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'cr2', 'nef', 'arw', 'dng'] 
      },
      { name: '所有文件', extensions: ['*'] }
    ]
  });
  
  if (result.canceled) {
    return [];
  }
  
  // 读取文件信息
  const files = await Promise.all(
    result.filePaths.map(async (filePath) => {
      const stats = await fs.stat(filePath);
      return {
        path: filePath,
        name: path.basename(filePath),
        size: stats.size,
        lastModified: stats.mtime
      };
    })
  );
  
  return files;
});

// 导出图片到文件夹
ipcMain.handle('export-images', async (event, { images, settings }) => {
  try {
    const result = await dialog.showOpenDialog({
      title: '选择导出文件夹',
      properties: ['openDirectory', 'createDirectory']
    });
    
    if (result.canceled) {
      return { success: false, error: '用户取消操作' };
    }
    
    const exportPath = result.filePaths[0];
    let exportedCount = 0;
    const errors = [];
    
    // 创建导出进度回调
    const sendProgress = (current, total) => {
      event.sender.send('export-progress', { current, total });
    };
    
    for (let i = 0; i < images.length; i++) {
      const imageInfo = images[i];
      try {
        // 生成文件名
        const fileName = generateFileName(imageInfo, i, images.length, settings.namingRule);
        const destPath = path.join(exportPath, fileName);
        
        if (settings.includeRatings && imageInfo.rating > 0) {
          // 尝试写入评分到EXIF
          await exportImageWithRating(imageInfo.path, destPath, imageInfo.rating);
        } else {
          // 直接复制文件
          await fs.copyFile(imageInfo.path, destPath);
        }
        
        exportedCount++;
        sendProgress(exportedCount, images.length);
        
        // 稍微延迟以避免界面卡顿
        await new Promise(resolve => setTimeout(resolve, 10));
        
      } catch (error) {
        console.error(`导出图片失败: ${imageInfo.name}`, error);
        errors.push({
          file: imageInfo.name,
          error: error.message
        });
      }
    }
    
    return { 
      success: true, 
      path: exportPath, 
      exportedCount, 
      totalCount: images.length,
      errors 
    };
    
  } catch (error) {
    console.error('导出过程出错:', error);
    return { success: false, error: error.message };
  }
});

// 生成文件名
function generateFileName(imageInfo, index, total, namingRule) {
  const extension = path.extname(imageInfo.name);
  const nameWithoutExt = path.basename(imageInfo.name, extension);
  
  switch(namingRule) {
    case 'sequential':
      return `IMG_${String(index + 1).padStart(String(total).length, '0')}${extension}`;
    case 'timestamp':
      const timestamp = new Date().toISOString().slice(0,19).replace(/[:T]/g, '').replace(/-/g, '');
      return `${timestamp}_${String(index + 1).padStart(3, '0')}${extension}`;
    case 'rating':
      const stars = '★'.repeat(imageInfo.rating || 0);
      return `${stars}_${nameWithoutExt}${extension}`;
    default:
      return imageInfo.name;
  }
}

// 导出图片并写入评分
async function exportImageWithRating(sourcePath, destPath, rating) {
  try {
    // 读取源文件
    const imageBuffer = await fs.readFile(sourcePath);
    
    // 检查文件类型
    const extension = path.extname(sourcePath).toLowerCase();
    
    if (['.jpg', '.jpeg'].includes(extension)) {
      // JPEG文件 - 使用piexif写入EXIF
      await writeRatingToJPEG(imageBuffer, destPath, rating);
    } else {
      // 其他格式 - 直接复制
      await fs.copyFile(sourcePath, destPath);
    }
  } catch (error) {
    console.error('写入评分失败，直接复制文件:', error);
    // 失败时直接复制原文件
    await fs.copyFile(sourcePath, destPath);
  }
}

// 写入评分到JPEG文件的EXIF
async function writeRatingToJPEG(imageBuffer, destPath, rating) {
  return new Promise((resolve, reject) => {
    try {
      const imageData = imageBuffer.toString('binary');
      
      console.log(`正在为图片写入评分: ${rating}星`);
      
      // 读取现有EXIF数据
      let exifObj = {};
      try {
        exifObj = piexif.load(imageData);
        console.log('成功读取现有EXIF数据');
      } catch (e) {
        console.log('没有EXIF数据，创建新的EXIF对象');
        exifObj = { 
          "0th": {}, 
          "Exif": {}, 
          "GPS": {}, 
          "Interop": {}, 
          "1st": {},
          "thumbnail": null
        };
      }
      
      // 确保Exif字段存在
      if (!exifObj.Exif) {
        exifObj.Exif = {};
      }
      
      // 写入评分到EXIF - 使用多个标准标签确保兼容性
      const exifRating = rating; // 直接使用1-5的值
      const exifRatingPercent = rating * 20; // 转换为0-100范围
      
      console.log(`设置EXIF评分: ${exifRating}, 百分比: ${exifRatingPercent}`);
      
      // 方法1: 使用Windows/Microsoft标准标签
      exifObj.Exif[piexif.ExifIFD.Rating] = exifRatingPercent;
      
      // 方法2: 使用XMP Rating标签 (0x4746)
      exifObj.Exif[0x4746] = exifRating;
      
      // 方法3: 使用RatingPercent标签
      exifObj.Exif[piexif.ExifIFD.RatingPercent] = exifRatingPercent;
      
      // 方法4: 在0th字段也写入（某些软件读取这里）
      if (!exifObj["0th"]) exifObj["0th"] = {};
      exifObj["0th"][piexif.ImageIFD.Rating] = exifRatingPercent;
      
      try {
        // 插入EXIF数据并保存
        const exifBytes = piexif.dump(exifObj);
        const newImageData = piexif.insert(exifBytes, imageData);
        
        // 保存文件
        const buffer = Buffer.from(newImageData, 'binary');
        fs.writeFile(destPath, buffer).then(() => {
          console.log(`成功写入评分到: ${destPath}`);
          resolve();
        }).catch(reject);
        
      } catch (exifError) {
        console.error('EXIF操作失败，直接复制文件:', exifError);
        // EXIF操作失败时直接复制原文件
        fs.writeFile(destPath, imageBuffer).then(resolve).catch(reject);
      }
      
    } catch (error) {
      console.error('写入评分完全失败，直接复制文件:', error);
      // 完全失败时直接复制原文件
      fs.writeFile(destPath, imageBuffer).then(resolve).catch(reject);
    }
  });
}

// 打开文件夹
ipcMain.handle('open-folder', async (event, folderPath) => {
  try {
    await shell.openPath(folderPath);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});