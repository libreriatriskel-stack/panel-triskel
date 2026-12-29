"""Lee el catálogo público de libreriatriskel.com.ar y guarda web.json
(código de barras, nombre, foto y variantes de cada producto)."""
import html, json, os, sys, time, urllib.request

BASE = "https://www.libreriatriskel.com.ar/wp-json/wc/store/v1/products"
CAMPOS = "id,parent,sku,name,variation,images,permalink,prices"


def pagina(extra, n):
    url = f"{BASE}?per_page=100&orderby=id&order=asc&_fields={CAMPOS}&page={n}{extra}"
    for intento in range(4):
        try:
            pedido = urllib.request.Request(url, headers={"User-Agent": "PanelTriskel/1.0"})
            with urllib.request.urlopen(pedido, timeout=60) as r:
                return json.load(r)
        except Exception as e:
            print("reintento", n, extra, e)
            if intento == 3:
                raise
            time.sleep(10 * (intento + 1))


def todo(extra=""):
    salida, n = [], 1
    while True:
        datos = pagina(extra, n)
        salida += datos
        if len(datos) < 100:
            return salida
        n += 1
        time.sleep(0.3)


def foto(x):
    return x["images"][0]["src"] if x.get("images") else ""


def precio(x):
    p = x.get("prices") or {}
    return int(p.get("regular_price") or 0) // 10 ** int(p.get("currency_minor_unit") or 0)


productos, variantes = todo(), todo("&type=variation")
hijos = {}
for v in variantes:
    if v["sku"]:
        color = html.unescape(v.get("variation") or "").replace("Color: ", "").strip()
        hijos.setdefault(v["parent"], []).append([v["sku"], color, foto(v)])
filas = [[p["sku"], html.unescape(p["name"]), foto(p), hijos.get(p["id"], []), p["permalink"].rstrip("/").split("/")[-1], precio(p)] for p in productos if p["sku"] or p["id"] in hijos]

if os.path.exists("web.json"):
    antes = len(json.load(open("web.json", encoding="utf-8"))["filas"])
    if len(filas) < antes * 0.8:
        sys.exit(f"Vinieron muy pocos productos ({len(filas)}, antes {antes}). No se cambia nada.")
if not filas:
    sys.exit("La web no devolvió productos.")

urls = [f[2] for f in filas if f[2]]
pre = os.path.commonprefix(urls) if len(urls) > 1 else ""
corta = lambda u: u[len(pre):] if pre and u.startswith(pre) else u
filas = [[s, n, corta(f), [[a, b, corta(c)] for a, b, c in h], *resto] for s, n, f, h, *resto in filas]
with open("web.json", "w", encoding="utf-8") as f:
    f.write('{"pre":' + json.dumps(pre) + ',"filas":[\n' + ",\n".join(json.dumps(x, ensure_ascii=False, separators=(",", ":")) for x in filas) + "\n]}\n")
print(len(filas), "productos,", sum(len(x[3]) for x in filas), "variantes")
