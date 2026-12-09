// AUTOMATIC GITHUB UPLOADER FOR SMART FARM MANAGER
// Runs in pure Node.js (no Git installation required!)
// Usage: node push-to-github.js <GITHUB_TOKEN> [REPO_NAME]

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const token = process.argv[2] || process.env.GITHUB_TOKEN;
const repoName = process.argv[3] || 'smart-farm-manager';
const commitMsg = process.argv[4] || 'Add Edit & Delete options across all modules and Clear/Reset data option';

if (!token) {
  console.log('========================================================================');
  console.log('❌ GITHUB TOKEN REQUIRED');
  console.log('========================================================================');
  console.log('To upload your files directly to GitHub, run:');
  console.log('  node push-to-github.js <YOUR_GITHUB_TOKEN> [REPO_NAME]');
  console.log('');
  console.log('How to get a GitHub Token (in 1 minute):');
  console.log('1. Go to: https://github.com/settings/tokens/new');
  console.log('2. Note: "Smart Farm Manager"');
  console.log('3. Select scope: Check [x] "repo"');
  console.log('4. Click "Generate token" and copy it.');
  console.log('5. Run: node push-to-github.js ghp_yourTokenHere');
  console.log('========================================================================');
  process.exit(1);
}

const headers = {
  'Authorization': `token ${token}`,
  'User-Agent': 'Smart-Farm-Manager-Uploader',
  'Accept': 'application/vnd.github.v3+json',
  'Content-Type': 'application/json',
};

async function api(endpoint, options = {}) {
  const url = endpoint.startsWith('http') ? endpoint : `https://api.github.com${endpoint}`;
  const res = await fetch(url, { ...options, headers: { ...headers, ...options.headers } });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, data };
}

function getFiles(dir, baseDir = dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  let files = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    const relPath = path.relative(baseDir, fullPath).replace(/\\/g, '/');

    if (
      entry.name.includes('node_modules') ||
      entry.name.includes('dist') ||
      entry.name.includes('- Copy') ||
      entry.name === '.git' ||
      entry.name === '.tmp' ||
      entry.name === '.env' ||
      (entry.name.startsWith('.env.') && !entry.name.endsWith('.example')) ||
      entry.name.endsWith('.log') ||
      entry.name === 'push-to-github.js'
    ) {
      continue;
    }

    if (entry.isDirectory()) {
      files = files.concat(getFiles(fullPath, baseDir));
    } else {
      files.push({ fullPath, relPath });
    }
  }
  return files;
}

async function upload() {
  console.log('🚀 Connecting to GitHub...');
  
  // 1. Get authenticated user
  const userRes = await api('/user');
  if (!userRes.ok) {
    console.error('❌ Authentication failed. Please check your GitHub token.');
    console.error(userRes.data?.message || userRes.status);
    process.exit(1);
  }
  const username = userRes.data.login;
  console.log(`✅ Authenticated as: ${username}`);

  // 2. Create or find repo
  console.log(`📦 Checking repository: ${username}/${repoName}...`);
  let repoRes = await api(`/repos/${username}/${repoName}`);
  if (!repoRes.ok) {
    console.log(`Creating new GitHub repository: ${repoName}...`);
    repoRes = await api('/user/repos', {
      method: 'POST',
      body: JSON.stringify({
        name: repoName,
        description: 'SMART FARM MANAGER - Full-stack 20-Acre Agricultural Management System (Sugarcane, Wheat, Onion)',
        private: false,
        auto_init: true,
      }),
    });
    if (!repoRes.ok) {
      console.error('❌ Failed to create repository:', repoRes.data?.message);
      process.exit(1);
    }
    console.log('✅ Repository created successfully!');
    // Brief pause for GitHub to initialize branch
    await new Promise(r => setTimeout(r, 2000));
  } else {
    console.log('✅ Existing repository found.');
  }

  // 3. Scan files
  console.log('📂 Scanning local project files...');
  const files = getFiles(__dirname);
  console.log(`Found ${files.length} project files to upload.`);

  // 4. Upload files via Git Tree API
  console.log('⏳ Uploading file contents (blobs)...');
  const treeItems = [];
  let count = 0;

  for (const file of files) {
    const content = fs.readFileSync(file.fullPath);
    const isBinary = file.relPath.endsWith('.ico') || file.relPath.endsWith('.png') || file.relPath.endsWith('.jpg');
    
    const blobRes = await api(`/repos/${username}/${repoName}/git/blobs`, {
      method: 'POST',
      body: JSON.stringify({
        content: content.toString(isBinary ? 'base64' : 'utf8'),
        encoding: isBinary ? 'base64' : 'utf-8',
      }),
    });

    if (blobRes.ok) {
      treeItems.push({
        path: file.relPath,
        mode: '100644',
        type: 'blob',
        sha: blobRes.data.sha,
      });
      count++;
      process.stdout.write(`\rUploaded ${count}/${files.length} files...`);
    } else {
      console.warn(`\nWarning: Could not upload ${file.relPath}: ${blobRes.data?.message}`);
    }
  }

  console.log('\n🌿 Creating Git tree & commit...');
  // Get latest commit on main/master
  let refRes = await api(`/repos/${username}/${repoName}/git/ref/heads/main`);
  let baseCommitSha = refRes.data?.object?.sha;
  let branch = 'main';

  if (!refRes.ok) {
    refRes = await api(`/repos/${username}/${repoName}/git/ref/heads/master`);
    baseCommitSha = refRes.data?.object?.sha;
    branch = 'master';
  }

  const treeRes = await api(`/repos/${username}/${repoName}/git/trees`, {
    method: 'POST',
    body: JSON.stringify({
      base_tree: baseCommitSha,
      tree: treeItems,
    }),
  });

  if (!treeRes.ok) {
    console.error('❌ Failed to create tree:', treeRes.data?.message);
    process.exit(1);
  }

  const commitRes = await api(`/repos/${username}/${repoName}/git/commits`, {
    method: 'POST',
    body: JSON.stringify({
      message: commitMsg,
      tree: treeRes.data.sha,
      parents: baseCommitSha ? [baseCommitSha] : [],
    }),
  });

  if (!commitRes.ok) {
    console.error('❌ Failed to create commit:', commitRes.data?.message);
    process.exit(1);
  }

  // Update ref
  const updateRefRes = await api(`/repos/${username}/${repoName}/git/refs/heads/${branch}`, {
    method: 'PATCH',
    body: JSON.stringify({
      sha: commitRes.data.sha,
      force: true,
    }),
  });

  console.log('========================================================================');
  console.log('🎉 SUCCESS! YOUR CODE IS NOW LIVE ON GITHUB!');
  console.log(`🔗 Repository URL: https://github.com/${username}/${repoName}`);
  console.log('========================================================================');
}

upload().catch(err => {
  console.error('Unexpected error:', err);
  process.exit(1);
});
