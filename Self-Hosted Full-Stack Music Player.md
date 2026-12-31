# Self-Hosted Full-Stack Music Player — Windows-to-Linux VM Migration

## Project Overview
Migrated a full-stack PHP/MySQL web application from a Windows desktop environment to an isolated **Ubuntu Linux Virtual Machine** running on **Oracle VirtualBox**, powered by **XAMPP (Apache + MariaDB/MySQL + PHP)**.

### Tech Stack & Environment
* **Host OS:** Windows 11
* **Hypervisor:** Oracle VirtualBox (with Guest Additions & `vboxsf` Shared Folders)
* **Guest OS:** Ubuntu Linux
* **Web Server & Database:** XAMPP (`/opt/lampp`), Apache, MySQL/MariaDB on custom port `3307`, phpMyAdmin
* **Application:** PHP, MySQL (`mysqli`), HTML5 Audio/Video Streaming with HTTP Range support

---

## Architecture & Migration Steps

### 1. Cross-OS File Transfer (`Windows Host` → `Ubuntu Guest`)
* **Challenge:** VirtualBox isolates the Guest OS from the Host OS. Native clipboard sharing only supports plain text, not binary files.
* **Solution:** Configured a VirtualBox **Shared Folder** pointing to the Windows `Documents` directory with **Auto-mount** enabled, then granted the Ubuntu user group permissions (`vboxsf`) to access `/media/sf_Documents`.

### 2. Custom MySQL Port Configuration (`3307`)
* **Challenge:** Default Linux XAMPP runs MySQL on port `3306`, whereas the application database layer expected port `3307`.
* **Solution:**
  1. Updated `port = 3307` under both `[client]` and `[mysqld]` in `/opt/lampp/etc/my.cnf`.
  2. Configured phpMyAdmin to connect to the custom port by adding `$cfg['Servers'][$i]['port'] = '3307';` in `/opt/lampp/phpmyadmin/config.inc.php`.
  3. Installed `net-tools` (`netstat`) so XAMPP's service control script could verify port availability cleanly.
  4. Imported the `.sql` schema into `music_app` via phpMyAdmin.

### 3. Linux Deployment, Ownership & Path Refactoring
* **Challenge:** Windows drive letters (`D:/Music`) do not exist in Linux, and files copied via `sudo` were locked out from Apache's web server user (`daemon`).
* **Solution:**
  1. Deployed application source files into Apache's web root (`/opt/lampp/htdocs/music-app`).
  2. Refactored `$musicDir` in `scan.php` and `index.php` from `'D:/Music'` to `'/opt/lampp/htdocs/music-app/music'`.
  3. Assigned proper Linux permissions (`755`) and ownership (`daemon:daemon`) so PHP's `RecursiveDirectoryIterator` could index tracks and stream audio.

---

## Key Troubleshooting & Lessons Learned
* **HTTP 500 Internal Server Error on `scan.php`:** Caused by PHP's `RecursiveDirectoryIterator` throwing an uncaught exception when pointed at a non-existent Windows path (`D:/Music`). Resolved by updating `$musicDir` to the Linux filesystem path.
* **phpMyAdmin Configuration Error:** A missing semicolon (`;`) and root-only file permissions (`600`) in `config.inc.php` blocked phpMyAdmin from loading. Resolved via PHP CLI syntax verification and `chmod 644`.
* **Apache `Permission Denied` on Media Files:** Resolved by transferring media directory ownership to XAMPP's runtime user (`chown -R daemon:daemon`).
