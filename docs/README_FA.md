# راهنمای GNS Downloader — نسخه 6.57

GNS Downloader یک دانلودمنیجر دسکتاپ مبتنی بر Python و PySide6 است.

## نسخه 6.57

- قابلیت انتقال خودکار دانلودهای مرورگر از طریق پروتکل `gnsdownloader://` در نسخه 6.53 معرفی شد و در نسخه 6.57 حفظ شده است.
- بسته فعلی افزونه مرورگر نسخه **1.4.4** است. [دریافت آرشیو رسمی](https://github.com/meicamghe/FDMX/blob/main/browser-extensions/GNS-Downloader-browser-extensions-1.4.4-final.zip) · [گردش‌کار ساخت 1.4.4](https://github.com/meicamghe/FDMX/actions/workflows/build-browser-extensions.yml) · [اطلاعیه حریم خصوصی](../browser-extensions/PRIVACY.md) · [راهنمای ساخت از سورس](../browser-extensions/SOURCE-BUILD.md).
- از منوی **Tools → Install browser extensions…** راهنمای نصب افزونه Firefox و Chrome در دسترس است. Firefox از فهرست رسمی AMO نصب می‌شود؛ Chrome تا زمان انتشار در Chrome Web Store با Developer mode و گزینه Load unpacked نصب می‌شود.

- دانلود Artifactهای GitHub Actions ابتدا بدون توکن امتحان می‌شود؛ فقط اگر GitHub دسترسی را رد کند، درخواست توکن نمایش داده می‌شود.
- توکن در فایل‌های وظایف و تاریخچه ذخیره نمی‌شود و هنگام انتقال به دامنه دیگر در هدر درخواست ارسال نخواهد شد.
- دانلودهای تکمیل‌شده بر اساس جدیدترین زمان پایان در بالای فهرست قرار می‌گیرند و با اولین کلیک Start دانلود آغاز می‌شود.
- ورود و خروج فهرست دانلود با CSV و JSON انجام می‌شود و اطلاعات نوع دانلود و انتخاب صوت/ویدئو در رفت‌وبرگشت حفظ می‌شود.
- در پنجره جزئیات هر دانلود HTTP می‌توان تعداد اتصال‌های فعال را حین دانلود تا ۱۶ افزایش داد؛ پارت‌های دریافت‌شده حفظ و تغییر نقشه Resume با نشانگر بازیابی محافظت می‌شود.
- ترجمه منوها، تب‌ها، تنظیمات و عملیات رایج برای ۹ زبان موجود است؛ متن‌های وضعیت/خطا و بعضی پنجره‌های تخصصی ممکن است همچنان انگلیسی باشند.

نسخه دسکتاپ **6.57** نسخه پایدار هدف این شاخه است. بسته‌های Windows Setup، Windows Portable و Ubuntu/Debian پس از تکمیل CI در صفحه رسمی Release منتشر می‌شوند. [یادداشت‌های انتشار 6.57](releases/6.57.md) جزئیات تغییرات را توضیح می‌دهد. فایل اصلی و مرجع برنامه `FDMX_v6_50.py` است.

- دانلود ویدئو و صدا از YouTube با کتابخانه `yt-dlp` انجام می‌شود. برای ادغام بهترین کیفیت تصویر و صدا به FFmpeg نیاز است؛ دانلود فقط صوت به FFmpeg نیاز ندارد.
- انواع پروکسی HTTP، HTTPS، SOCKS4، SOCKS4a، SOCKS5 و SOCKS5h پشتیبانی می‌شوند. در بسته‌های آماده، پشتیبانی SOCKS با PySocks همراه برنامه بسته‌بندی می‌شود. آدرس پروکسی باید میزبان و پورت معتبر داشته باشد؛ مسیر، Query و Fragment در آدرس پذیرفته نمی‌شوند تا اشتباهاً نادیده گرفته نشوند.
- آپدیتر فقط انتشارهای پایدار با تگ نسخه عددی معتبر را بررسی می‌کند، بالاترین نسخه را انتخاب می‌کند و اندازه فایل و در صورت وجود SHA-256 اعلام‌شده در GitHub را اعتبارسنجی می‌کند. لغو دانلود فایل نصب‌کننده نیز پشتیبانی می‌شود.
- نسخه‌های Portable و اجرای مستقیم از سورس، صفحه انتشار GitHub را باز می‌کنند؛ نصب خودکار Setup برای نسخه نصب‌شده ویندوز در نظر گرفته شده است.

ساخت‌های CI قبلی ویندوز و لینوکس برای کد نسخه 6.57 موفق بوده‌اند؛ پس از آخرین تغییرات، هر دو بسته باید دوباره ساخته و آزمون شوند. تست دستی و واقعی دانلود همچنان لازم است. این تست‌ها جایگزین آزمایش واقعی دانلود از YouTube، اتصال پروکسی و تست دستی رابط گرافیکی نیستند.

## نسخه و محیط اجرا

- **نسخه برنامه:** 6.57
- **فایل اصلی و مرجع پروژه:** `FDMX_v6_50.py`
- **نسخه Python:** **3.12**
- **ویندوز:** بسته‌های اجرایی Windows 10/11 نسخه ۶۴ بیتی
- **لینوکس:** اجرای سورس فعلی با دستور `python ubuntu.py` یا `python FDMX_v6_50.py`
- **ظاهر برنامه:** در ویندوز تم Windows 11 Fluent و در لینوکس تم Ubuntu Yaru به‌صورت خودکار انتخاب می‌شود.
- تب Theme Studio و Plugin Manager در رابط برنامه وجود ندارند.

## تغییرات نسخه 6.42 (تاریخچه)

- نمایش شکست خط توضیحات انتشار در آپدیتر اصلاح شد؛ اگر توضیحات خالی باشد، متن جایگزین کاربردی نمایش داده می‌شود.
- مسیر آیکون نصب‌کننده ویندوز اصلاح شد تا فایل آیکون تولیدشده هنگام ساخت Setup به‌درستی پیدا شود.
- بهبودهای موتور دانلود نسخه 6.41، تنظیم تعداد پارت‌ها و حفظ اطلاعات Resume در این نسخه نیز حفظ شده‌اند.

## تغییرات نسخه 6.41

- تعداد اتصال‌های دانلود به‌صورت ثابت و قابل پیش‌بینی تنظیم شده است: مقدار پیش‌فرض **۸ پارت** و بازه قابل تنظیم **۱ تا ۱۶ پارت** برای هر فایل.
- اندازه‌گیری تطبیقی سرعت و انتخاب خودکار تعداد پارت حذف شده است.
- دانلودهای نیمه‌تمام، نقشه بازه‌های بایتی قبلی خود را حفظ می‌کنند تا تغییر تنظیمات باعث خرابی Resume نشود.
- آپدیتر پیش از دانلود، نسخه مقصد و توضیحات انتشار را نمایش می‌دهد و فقط یک‌بار برای دانلود تأیید می‌گیرد؛ پس از دریافت و بررسی صحت فایل، نصب بدون تأیید دوم آغاز می‌شود.
- آیکون لینوکس با آیکون داخل برنامه هماهنگ شده است.
- ساخت‌های شاخه فقط Artifact آزمایشی تولید می‌کنند و انتشار رسمی فقط با Tag نسخه انجام می‌شود.

## قابلیت‌های معرفی‌شده در نسخه 6.40 (تاریخی)

- بخش **About** اکنون سازنده را با نام **MeysamGNS** معرفی می‌کند و ذکر می‌کند که توسعه با کمک **ChatGPT** انجام شده است.
- از منوی **Help → Check for updates** می‌توان نسخه پایدار جدید را در GitHub بررسی کرد. در ویندوز، فایل Setup نسخه جدید دریافت می‌شود و پس از بررسی اندازه و در صورت وجود، SHA-256، امکان اجرای نصب‌کننده نمایش داده می‌شود.
- تم Ubuntu Yaru برای اجرای لینوکس اضافه شده است؛ ظاهر Windows 11 Fluent در ویندوز حفظ می‌شود.
- موتور تطبیقی نسخه‌های قبلی در نسخه 6.41 با تعداد پارت ثابت و قابل تنظیم جایگزین شده است.
- پس از پایان موفق دانلود، پنجره جزئیات به دکمه‌های **Open** و **Close** تغییر می‌کند.

## دریافت نسخه 6.57

فایل‌های رسمی نسخه **6.57** منتشر شده‌اند و از لینک‌های مستقیم زیر قابل دریافت هستند:

- **Windows Setup:** [GNS-Downloader-Setup.exe](https://github.com/meicamghe/FDMX/releases/download/6.57/GNS-Downloader-Setup.exe)
- **Windows Portable:** [GNS-Downloader-Portable-Windows-x64.zip](https://github.com/meicamghe/FDMX/releases/download/6.57/GNS-Downloader-Portable-Windows-x64.zip)
- **Ubuntu/Debian AMD64:** [GNS-Downloader-6.57-amd64.deb](https://github.com/meicamghe/FDMX/releases/download/6.57/GNS-Downloader-6.57-amd64.deb)
- **صفحه انتشار و یادداشت‌ها:** [GNS Downloader 6.57 در GitHub](https://github.com/meicamghe/FDMX/releases/tag/6.57)

افزونه مرورگر جداگانه و با نسخه **1.4.4** ارائه می‌شود: [دریافت بسته افزونه](https://github.com/meicamghe/FDMX/blob/main/browser-extensions/GNS-Downloader-browser-extensions-1.4.4-final.zip).

- **[Windows Setup](https://github.com/meicamghe/FDMX/actions/runs/48526930082)** — در بخش Artifacts فایل `GNS-Downloader-Setup-v6.57` را دریافت کنید.
- **[Windows Portable](https://github.com/meicamghe/FDMX/actions/runs/48526930082)** — فایل `GNS-Downloader-Portable-v6.57` را دریافت کنید.
- **[Ubuntu/Debian DEB](https://github.com/meicamghe/FDMX/actions/runs/48526930136)** — فایل `GNS-Downloader-Linux-DEB-v6.57` را دریافت کنید.

این Artifactها در تاریخ **۲۴ دسامبر ۲۰۲۶** منقضی می‌شوند. هنوز انتشار دائمی GitHub Release برای 6.57 انجام نشده است. افزونه مرورگر جداگانه است: [دریافت بسته افزونه نسخه 1.4.4](https://github.com/meicamghe/FDMX/blob/main/browser-extensions/GNS-Downloader-browser-extensions-1.4.4-final.zip). برای Firefox از [فهرست Mozilla Add-ons](https://addons.mozilla.org/en-US/firefox/addon/gns-download-manager/) استفاده کنید.

آپدیتر داخل برنامه برای نسخه نصب‌شده ویندوز طراحی شده است. نسخه Portable و اجرای مستقیم از سورس، صفحه انتشار را باز می‌کنند.

## نصب و اجرای لینوکس (Ubuntu و Debian)

بسته نصب بومی **`.deb` مخصوص Ubuntu و Debian** برای نسخه 6.57 از [انتشار رسمی](https://github.com/meicamghe/FDMX/releases/download/6.57/GNS-Downloader-6.57-amd64.deb) قابل دریافت است. برای اجرای برنامه به Wine نیاز ندارید؛ نسخه لینوکس از همان سورس اصلی ساخته می‌شود و تم Ubuntu Yaru را خودکار انتخاب می‌کند. فعلاً AppImage و Flatpak ارائه نمی‌شوند.

### نصب سریع: بسته آماده لینوکس

بسته آماده **DEB برای معماری AMD64** از [انتشار رسمی نسخه 6.57](https://github.com/meicamghe/FDMX/releases/download/6.57/GNS-Downloader-6.57-amd64.deb) قابل دریافت است. فایل را دانلود و با APT نصب کنید؛ برای این روش به Git، Python، محیط مجازی یا Wine نیازی ندارید.

معماری سیستم را بررسی کنید؛ خروجی باید `amd64` باشد:

```bash
dpkg --print-architecture
```

دانلود و نصب بسته (APT وابستگی‌های اعلام‌شده را خودکار نصب می‌کند):

```bash
sudo apt install ./GNS-Downloader-6.57-amd64.deb
```

پس از نصب، برنامه را از منوی برنامه‌های دسکتاپ اجرا کنید یا در ترمینال دستور `gns-downloader` را بزنید. بسته روی Ubuntu 22.04 با معماری AMD64 ساخته و تست نصب و اجرا شده است. فعلاً AppImage و Flatpak ارائه نمی‌شوند.

### روش جایگزین: اجرا از سورس (نیازمند Git و Python 3.12)

### ۱. نصب کتابخانه‌های موردنیاز سیستم

در ترمینال Ubuntu یا Debian اجرا کنید:

```bash
sudo apt update
sudo apt install -y git libegl1 libgl1 libxkbcommon0 libdbus-1-3
```

### ۲. بررسی و نصب Python 3.12

نسخه **Python 3.12** نسخه‌ای است که در CI پروژه استفاده و آزمایش می‌شود. ابتدا بررسی کنید نصب باشد:

```bash
python3.12 --version
```

اگر نصب نیست، روش متناسب با توزیع خود را اجرا کنید:

**Ubuntu 24.04 LTS** (نسخه Python 3.12 در مخزن رسمی اوبونتو موجود است):

```bash
sudo apt update
sudo apt install -y python3.12 python3.12-venv python3-pip
```

**Ubuntu 22.04 یا Debian 12:** مخزن استاندارد این نسخه‌ها Python 3.12 را به‌عنوان مفسر پیش‌فرض ارائه نمی‌کند. مدیر مستقل Python با نام `uv` را نصب کنید و با آن Python 3.12 را دریافت کنید:

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
uv python install 3.12
```

اگر دستور `uv` شناخته نشد، یک ترمینال جدید باز کنید.

### ۳. دریافت سورس و ساخت محیط مجازی

ابتدا سورس را دریافت کنید:

```bash
git clone https://github.com/meicamghe/FDMX.git
cd FDMX
```

در Ubuntu 24.04 محیط مجازی را با دستور زیر بسازید:

```bash
python3.12 -m venv .venv
```

در Ubuntu 22.04 یا Debian 12 از دستور زیر استفاده کنید:

```bash
uv venv --python 3.12 --seed .venv
```

سپس محیط مجازی را فعال و وابستگی برنامه را نصب کنید:

```bash
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install PySide6-Essentials yt-dlp PySocks
```

محیط مجازی باعث می‌شود وابستگی‌های برنامه از Python و بسته‌های سیستمی جدا بمانند.

### ۴. اجرای برنامه

```bash
python ubuntu.py
```

همچنین می‌توانید فایل اصلی را مستقیماً اجرا کنید:

```bash
python FDMX_v6_50.py
```

برای اجرای دوباره در ترمینال جدید، وارد پوشه پروژه شوید و محیط مجازی را فعال کنید:

```bash
cd FDMX
source .venv/bin/activate
python ubuntu.py
```

### رفع خطاهای رایج

- اگر Qt درباره افزونه `xcb` یا کتابخانه اشتراکیِ گم‌شده خطا داد، کتابخانه‌های تکمیلی زیر را نصب و برنامه را دوباره اجرا کنید:

```bash
sudo apt install -y libxcb-cursor0 libxcb-xinerama0 libxcb-icccm4 libxcb-keysyms1 libxcb-render-util0
```

- برنامه باید در نشست گرافیکی دسکتاپ اجرا شود؛ اجرای آن از SSH متنی و بدون نمایشگر گرافیکی معمولاً پنجره‌ای نشان نمی‌دهد.
- برای نصب مجدد وابستگی Python، درحالی‌که محیط مجازی فعال است اجرا کنید:

```bash
python -m pip install --force-reinstall PySide6-Essentials
```

## اجرای برنامه از سورس در ویندوز

Python **3.12** را نصب کنید و در PowerShell، در پوشه پروژه اجرا کنید:

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install PySide6-Essentials yt-dlp PySocks
python FDMX_v6_50.py
```

## ساخت بسته‌های ویندوز

ساخت فایل اجرایی ویندوز باید روی ویندوز انجام شود؛ PyInstaller ابزار کامپایل میان‌سکویی (Cross-Compile) نیست. برای ساخت به Python 3.12، PySide6-Essentials، PyInstaller، Pillow و Inno Setup نیاز دارید. روش بازتولیدپذیر ساخت و آزمون‌های دود (Smoke Test) در [Workflow ساخت ویندوز در GitHub Actions](../.github/workflows/build-fdmx-windows.yml) تعریف شده است.

## یکپارچگی مرورگر با افزونه 1.4.4

بسته فعلی افزونه همراه مرورگر نسخه 1.4.4 است و برای دسکتاپ 6.57 در نظر گرفته شده است. سورس Chrome و Firefox در پوشه `browser-extensions/` نگهداری می‌شود و [گردش‌کار ساخت افزونه‌ها](https://github.com/meicamghe/FDMX/actions/workflows/build-browser-extensions.yml) بسته‌های 1.4.4 را اعتبارسنجی و تولید می‌کند. [آرشیو رسمی ZIP نسخه 1.4.4](https://github.com/meicamghe/FDMX/blob/main/browser-extensions/GNS-Downloader-browser-extensions-1.4.4-final.zip) نیز در مخزن موجود است.

توضیحات فنی زیر، تاریخچه قابلیت‌های یکپارچگی مرورگر از نسخه 6.53 را نشان می‌دهد؛ بسته فعلی افزونه 1.4.4 است.

- لینک مستقیم فایل‌ها و دانلودهای مرورگر به‌طور خودکار به GNS Downloader سپرده می‌شوند. اگر برنامه بسته باشد، پروتکل ثبت‌شده `gnsdownloader://` آن را اجرا کرده و نشانی را به صف دانلود اضافه می‌کند.
- در Chrome و Firefox روی لینک راست‌کلیک کنید و گزینه **Download with GDM** را انتخاب کنید؛ آیکون افزونه نیز در نوار مرورگر قرار دارد.
- در صفحاتی که نشانی مستقیم صوت یا ویدئو ارائه می‌کنند، پیشنهاد دریافت رسانه نمایش داده می‌شود. در YouTube موتور `yt-dlp` برنامه وضوح‌های ویدئویی و نرخ بیت صوتی موجود، از جمله حالت فقط صوت، را استخراج می‌کند.
- گزینه **Tools → Install browser extensions…** در برنامه دسکتاپ راهنمای نصب از طریق Firefox AMO و نصب Chrome با Developer mode و گزینه Load unpacked را نمایش می‌دهد.
- فهرست موجود Firefox AMO و شناسه Gecko یعنی `fdmx-browser@gns.local` برای به‌روزرسانی در همان فهرست حفظ شده‌اند.

برای نصب افزونه از [آرشیو رسمی نسخه 1.4.4](https://github.com/meicamghe/FDMX/blob/main/browser-extensions/GNS-Downloader-browser-extensions-1.4.4-final.zip) استفاده کنید. برای بازتولید بسته از سورس، [راهنمای ساخت](../browser-extensions/SOURCE-BUILD.md) و [گردش‌کار CI](https://github.com/meicamghe/FDMX/actions/workflows/build-browser-extensions.yml) در دسترس است.

### دریافت و نصب افزونه Chrome

1. آرشیو رسمی [افزونه نسخه 1.4.4](https://github.com/meicamghe/FDMX/blob/main/browser-extensions/GNS-Downloader-browser-extensions-1.4.4-final.zip) را دریافت و استخراج کنید.
2. ZIP افزونه Chrome موجود در بسته 1.4.4 را استخراج کنید.
4. در نوار نشانی Chrome عبارت `chrome://extensions` را باز کنید و **Developer mode** را فعال کنید.
5. روی **Load unpacked** کلیک کنید و پوشه استخراج‌شده افزونه Chrome را که فایل `manifest.json` در آن قرار دارد انتخاب کنید.

### نصب یا به‌روزرسانی Firefox

از [فهرست رسمی GNS Download Manager در Mozilla Add-ons](https://addons.mozilla.org/en-US/firefox/addon/gns-download-manager/) استفاده کنید. برای نصب و به‌روزرسانی، نسخه موجود در فهرست رسمی AMO را بررسی کنید. برای آزمایش موقت در نسخه Developer Edition فایرفاکس، مسیر `about:debugging#/runtime/this-firefox` و گزینه **Load Temporary Add-on** را باز کنید.

## افزونه مرورگر GNS Downloader نسخه 1.4.4

نسخه بسته افزونه مرورگر **1.4.4** برای استفاده همراه دسکتاپ **6.57** در نظر گرفته شده است. فایل مرجع: [دریافت ZIP نسخه 1.4.4](https://github.com/meicamghe/FDMX/blob/main/browser-extensions/GNS-Downloader-browser-extensions-1.4.4-final.zip).

- کلیک روی لینک فایل و دانلودهای عادی HTTP/HTTPS به‌صورت خودکار به GNS منتقل می‌شود؛ اگر برنامه بسته باشد، پروتکل `gnsdownloader://` برنامه را اجرا می‌کند.
- منوی راست‌کلیک Chrome و Firefox گزینه **Download with GDM** را همراه آیکون برنامه نشان می‌دهد.
- صفحات دارای ویدئو یا صوت مستقیم، پنل پیشنهاد دانلود نمایش می‌دهند.
- در YouTube، افزونه کیفیت‌های تصویری و bitrateهای صوتی موجود و گزینه صوت-only را از موتور `yt-dlp` برنامه می‌گیرد تا کاربر انتخاب کند.
- نشست GitHub حفظ شده و کوکی‌ها خوانده یا ذخیره نمی‌شوند.

### نصب در Firefox

افزونه منتشرشده و تأییدشده: [GNS Download Manager در Mozilla Add-ons](https://addons.mozilla.org/en-US/firefox/addon/gns-download-manager/).

برای نصب یا به‌روزرسانی از همان فهرست AMO استفاده کنید؛ شناسه Gecko افزونه `fdmx-browser@gns.local` است. حداقل Firefox 140 لازم است. به‌دلیل ارسال آدرس لینک‌ها و دانلودها به برنامه دسکتاپ محلی، مجوز `websiteActivity` در manifest اعلام شده است؛ آدرس‌ها به سرویس ابری GNS ارسال نمی‌شوند. برای تست موقت در Firefox Developer Edition از `about:debugging#/runtime/this-firefox` و **Load Temporary Add-on** استفاده کنید.

### نصب در Chrome

1. بسته [افزونه نسخه 1.4.4](https://github.com/meicamghe/FDMX/blob/main/browser-extensions/GNS-Downloader-browser-extensions-1.4.4-final.zip) را دانلود کنید.
2. ZIP اصلی را استخراج کنید؛ سپس فایل ZIP مخصوص Chrome را از داخل آرشیو 1.4.4 استخراج کنید.
4. در Chrome وارد `chrome://extensions` شوید و **Developer mode** را روشن کنید.
5. روی **Load unpacked** بزنید و پوشه‌ای را انتخاب کنید که فایل `manifest.json` افزونه داخل آن است.

برای استفاده از افزونه، برنامه دسکتاپ **GNS Downloader 6.57** باید نصب باشد. اولین بار که مرورگر پروتکل خارجی برنامه را اجرا می‌کند ممکن است تأیید باز کردن برنامه را بخواهد.

راهنمای کامل: [browser-extensions/README.md](../browser-extensions/README.md)
## افزونه مرورگر و حریم خصوصی

سورس افزونه‌های Chrome و Firefox در پوشه `browser-extensions/` قرار دارد. سرویس ارتباط دسکتاپ فقط روی 127.0.0.1:38471 گوش می‌دهد؛ آن را روی شبکه محلی یا اینترنت عمومی منتشر نکنید.

وظایف و تاریخچه دانلود در پوشه `.fdmx` داخل پروفایل کاربر ذخیره می‌شوند. لینک دانلود ممکن است توکن خصوصی داشته باشد؛ پیش از ارسال لاگ، اطلاعات حساس URL را حذف کنید.

## حریم خصوصی و ارتباط افزونه با برنامه

افزونه مرورگر برای تحویل نشانی دانلود به برنامه دسکتاپ از پل محلی استفاده می‌کند. سرویس پل فقط روی رابط Loopback یعنی `127.0.0.1:38471` گوش می‌دهد؛ آن را روی شبکه محلی یا رابط عمومی در دسترس قرار ندهید.

کوکی‌های مرورگر برای انتقال دانلود صادر یا ذخیره نمی‌شوند. اطلاعات احراز هویت Artifactهای GitHub فقط در صورت نیاز به‌کار می‌روند و در فایل وظایف یا تاریخچه ذخیره نمی‌شوند. نشانی‌های دانلود ممکن است حاوی توکن خصوصی و موقت باشند؛ پیش از اشتراک‌گذاری گزارش‌ها و لاگ‌ها، این اطلاعات را حذف کنید.

## آزمون و بررسی کد

برای بررسی خطاهای نحوی فایل‌های ورودی اصلی و اجرای آزمون‌های رگرسیون YouTube از دستورات زیر استفاده کنید:

```bash
python -m py_compile FDMX_v6_50.py ubuntu.py
python -m unittest discover -s tests -p "test_youtube_integration_regressions.py" -v
python -m unittest discover -s tests -p "test_gns_downloader_regressions.py" -v
python -m unittest discover -s tests -p "test_download_list_roundtrip.py" -v
```

این آزمون‌های آفلاین جایگزین آزمایش زنده دانلود از YouTube، بررسی اتصال واقعی پروکسی یا آزمون دستی رابط گرافیکی نیستند.

## تست‌ها

```bash
python -m py_compile FDMX_v6_50.py ubuntu.py
python -m unittest discover -s tests -p "test_youtube_integration_regressions.py" -v
python -m unittest discover -s tests -p "test_gns_downloader_regressions.py" -v
python -m unittest discover -s tests -p "test_download_list_roundtrip.py" -v
```

فایل اصلی و مرجع برنامه فعلی `FDMX_v6_50.py` است؛ فایل‌های نسخه ۵ از شاخه اصلی مخزن حذف شده‌اند. فایل `ubuntu.py` نقطه شروع اجرای نسخه لینوکس است.

پیش از توزیع مجدد سورس یا فایل‌های اجرایی، [اطلاعیه مجوز پروژه](../LICENSE-NOTICE.md) را مطالعه کنید.
