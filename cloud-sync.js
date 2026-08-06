/**
 * GitHub 云同步模块
 * - saveToCloud(): POST 到本地 server.py，由服务器推送到 GitHub
 * - loadFromCloud(): 从 raw.githubusercontent.com 直接读取（支持 CORS）
 */
var CloudSync = (function() {

  function isConfigured() {
    return typeof GITHUB_CONFIG !== 'undefined' &&
           GITHUB_CONFIG.owner && GITHUB_CONFIG.owner !== 'YOUR_GITHUB_USERNAME';
  }

  /**
   * 保存数据到 GitHub（通过本地 server.py 中转）
   */
  function saveToCloud(data) {
    if (!isConfigured()) {
      return Promise.reject(new Error('请先配置 GitHub（cloud-config.js）'));
    }
    data._syncedAt = new Date().toISOString();

    return fetch('/api/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    .then(function(r) {
      if (!r.ok) return r.json().then(function(e) { throw new Error(e.error || 'HTTP ' + r.status); });
      return r.json();
    });
  }

  /**
   * 从 GitHub 读取数据（直接访问 raw URL，无需认证）
   */
  function loadFromCloud() {
    if (!isConfigured()) {
      return Promise.reject(new Error('请先配置 GitHub（cloud-config.js）'));
    }
    var url = 'https://raw.githubusercontent.com/' +
              GITHUB_CONFIG.owner + '/' + GITHUB_CONFIG.repo + '/' +
              GITHUB_CONFIG.branch + '/data.json';

    return fetch(url, { cache: 'no-store' })
    .then(function(r) {
      if (!r.ok) throw new Error('无法读取数据（HTTP ' + r.status + '）');
      return r.json();
    });
  }

  return { saveToCloud: saveToCloud, loadFromCloud: loadFromCloud };
})();
