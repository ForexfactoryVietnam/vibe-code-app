# Tải chuỗi bài Kiến thức + Công cụ hash lên frogvu.com qua FTP (Namecheap).
# Cách chạy: đặt file này cạnh thư mục "kien-thuc", "cong-cu-hash" và file sitemap-kien-thuc.xml rồi chạy:
#     python upload_kienthuc.py
# Mật khẩu được hỏi khi chạy, không lưu vào file.
import ftplib, getpass, io, os, urllib.request

HOST = "ftp.frogvu.com"
BASE = os.path.dirname(os.path.abspath(__file__))
FILES = [
    "kien-thuc/index.html",
    "kien-thuc/sha-256-la-gi/index.html",
    "kien-thuc/may-tinh-luong-tu-pha-vi-bitcoin/index.html",
    "kien-thuc/ma-hoa-khang-luong-tu-cho-website/index.html",
    "cong-cu-hash/index.html",
    "sitemap-kien-thuc.xml",
]
CHECK = {
    "https://frogvu.com/kien-thuc/": "Kiến thức Crypto",
    "https://frogvu.com/kien-thuc/sha-256-la-gi/": "SHA-256 là gì",
    "https://frogvu.com/kien-thuc/may-tinh-luong-tu-pha-vi-bitcoin/": "Máy tính lượng tử",
    "https://frogvu.com/kien-thuc/ma-hoa-khang-luong-tu-cho-website/": "X25519MLKEM768",
    "https://frogvu.com/cong-cu-hash/": "Công cụ hash",
}

user = input("Tên đăng nhập FTP: ").strip()
pwd = getpass.getpass("Mật khẩu FTP (gõ sẽ không hiện): ")

def ensure_dir(ftp, path):
    ftp.cwd("/")
    for part in path.strip("/").split("/"):
        if not part:
            continue
        try: ftp.cwd(part)
        except ftplib.error_perm: ftp.mkd(part); ftp.cwd(part)

try:
    ftp = ftplib.FTP_TLS(HOST, timeout=30); ftp.login(user, pwd); ftp.prot_p()
except Exception:
    ftp = ftplib.FTP(HOST, timeout=30); ftp.login(user, pwd)
root = "/public_html" if "public_html" in ftp.nlst("/") else ""
for rel in FILES:
    folder, name = os.path.split(rel)
    ensure_dir(ftp, root + "/" + folder)
    with open(os.path.join(BASE, rel), "rb") as f:
        ftp.storbinary("STOR " + name, io.BytesIO(f.read()))
    print("Đã tải lên", root + "/" + rel)
ftp.quit()

print("\nKiểm tra trang trên frogvu.com:")
for url, text in CHECK.items():
    try:
        r = urllib.request.urlopen(urllib.request.Request(url + "?v=1", headers={"User-Agent": "Mozilla/5.0"}), timeout=20)
        ok = text in r.read().decode("utf-8", "ignore")
        print(url, "->", r.status, "OK" if ok else "(không thấy nội dung, có thể do cache, thử xoá cache LiteSpeed)")
    except Exception as e:
        print(url, "-> lỗi:", e)
print("\nGợi ý: thêm https://frogvu.com/sitemap-kien-thuc.xml vào Google Search Console (Sơ đồ trang web).")
