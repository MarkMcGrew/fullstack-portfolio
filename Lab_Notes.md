🛠️ Systems Administration & Networking Lab Notes

A running log of hands-on troubleshooting, virtualization, and cross-OS networking labs built alongside my Computer Software Technology coursework.

1. Resolving Windows 11 SMB Authentication & Recursive NTFS Inheritance

Date: December 26, 2026
Environment: Windows 11 Desktop (Host) → Windows 11 Laptop (Client) over SMB (D:\Music, 94,095 files)

Symptom

• Client machine could resolve the host path (\\192.168.58.103\Music) and open a single subfolder, while all other subfolders returned Access Denied despite valid account credentials.

Root Causes Identified

1. SMB Authentication Lockout: The host had "Only allow Windows Hello sign-in for Microsoft accounts" enabled, blocking password-based SMB authentication over the network because Windows Hello PINs are TPM-bound to the local device.
2. Broken NTFS Inheritance: Migrating the media library across drives left orphaned ownership and stripped inheritance on individual subfolders.

Resolution Steps

1. Disabled Windows Hello-only sign-in on the host PC (while keeping it enabled on the client) so SMB logins could authenticate.
2. Reclaimed recursive ownership across the directory tree:cmd
takeown /F "D:\Music" /R /D Y
Use code with caution.
3. Reset broken per-folder ACLs and restored inheritance across all 94,095 items:cmd
icacls "D:\Music" /reset /T /C
Use code with caution.
4. Granted explicit network read/execute permissions down the tree:cmd
icacls "D:\Music" /grant "Authenticated Users:(OI)(CI)RX" /T /C
Use code with caution.
5. Mapped the share as a persistent M: drive (Reconnect at sign-in) on the client laptop.

Outcome

• Processed 94,095 files with 0 errors, restoring full cross-machine media access without consuming local laptop storage.
