# Tải trang Hải Sản Sông Công (index.html + thư mục img) lên frogvu.com/hai-san-song-cong/ qua FTP (Namecheap).
# Cách chạy: đặt file này cùng thư mục với index.html và thư mục img rồi chạy:  python upload_haisan.py
# Mật khẩu được hỏi khi chạy, không lưu vào file.
import ftplib, getpass, io, os, urllib.request

HOST = "ftp.frogvu.com"
LOCAL = os.path.join(os.path.dirname(os.path.abspath(__file__)), "index.html")
data = open(LOCAL, "rb").read()
user = input("Tên đăng nhập FTP: ").strip()
pwd = getpass.getpass("Mật khẩu FTP (gõ sẽ không hiện): ")

def ensure_dir(ftp, path):
    ftp.cwd("/")
    for part in path.strip("/").split("/"):
        try: ftp.cwd(part)
        except ftplib.error_perm: ftp.mkd(part); ftp.cwd(part)

try:
    ftp = ftplib.FTP_TLS(HOST, timeout=30); ftp.login(user, pwd); ftp.prot_p()
except Exception:
    ftp = ftplib.FTP(HOST, timeout=30); ftp.login(user, pwd)
root = "/public_html" if "public_html" in ftp.nlst("/") else ""
ensure_dir(ftp, root + "/hai-san-song-cong")
ftp.storbinary("STOR index.html", io.BytesIO(data))
try: ftp.mkd("img")
except ftplib.error_perm: pass
ftp.cwd("img")
imgdir = os.path.join(os.path.dirname(LOCAL), "img")
for f in (sorted(os.listdir(imgdir)) if os.path.isdir(imgdir) else []):
    if f.lower().endswith(".jpg"):
        ftp.storbinary("STOR " + f, open(os.path.join(imgdir, f), "rb")); print("Đã tải ảnh", f)
print("Đã tải lên", root + "/hai-san-song-cong/index.html")
ftp.quit()

url = "https://frogvu.com/hai-san-song-cong/"
try:
    r = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=20)
    ok = "Hải Sản Frogvu Sông Công" in r.read().decode("utf-8", "ignore")
    print(url, "->", r.status, "OK" if ok else "(không thấy nội dung trang)")
except Exception as e:
    print(url, "-> lỗi:", e)
