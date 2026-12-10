# Tải game Vua Lướt Sóng Vàng 2.0 lên frogvu.com qua FTP.
# Cách chạy: đứng trong thư mục web/quan-net rồi gõ:  python upload_ftp.py
# Mặc định tải vào /quan-net/choi-thu/ (bản chơi thử, không đè bản cũ ở /quan-net/).
# Mật khẩu được hỏi khi chạy, không lưu vào file.
import ftplib, getpass, io, os, sys, urllib.request

HOST = "ftp.frogvu.com"
FOLDER = sys.argv[1] if len(sys.argv) > 1 else "quan-net/choi-thu"
HERE = os.path.dirname(os.path.abspath(__file__))
FILES = ["index.html", "style.css", "game.js"]

user = input("Tên đăng nhập FTP: ").strip()
pwd = getpass.getpass("Mật khẩu FTP (gõ sẽ không hiện): ")

try:
    ftp = ftplib.FTP_TLS(HOST, timeout=30); ftp.login(user, pwd); ftp.prot_p()
except Exception:
    ftp = ftplib.FTP(HOST, timeout=30); ftp.login(user, pwd)

root = "/public_html" if "public_html" in ftp.nlst("/") else ""
ftp.cwd("/")
for part in (root + "/" + FOLDER).strip("/").split("/"):
    try:
        ftp.cwd(part)
    except ftplib.error_perm:
        ftp.mkd(part); ftp.cwd(part)
for name in FILES:
    with open(os.path.join(HERE, name), "rb") as f:
        ftp.storbinary("STOR " + name, io.BytesIO(f.read()))
    print("Đã tải lên", FOLDER + "/" + name)
ftp.quit()

url = "https://frogvu.com/" + FOLDER.strip("/") + "/?v=check"
try:
    r = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=20)
    ok = "VUA LƯỚT SÓNG VÀNG" in r.read().decode("utf-8", "ignore")
    print(url, "->", r.status, "OK" if ok else "(không thấy nội dung game)")
except Exception as e:
    print(url, "-> lỗi:", e)
