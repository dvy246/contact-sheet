import type { Locale } from '../config';

const en = {
  add: 'Add photos', folder: 'Add folder', clear: 'Clear', drop: 'Drop photos or a folder here',
  studio: "Open studio and reimport photos",
  local: 'Processing stays on this device', rename: 'Rename', convert: 'Resize & convert',
  format: 'Format', size: 'Longest edge', crop: 'Crop', quality: 'Quality', original: 'Original',
  download: 'Convert & download', failed: 'Failed', result: 'Last conversion', working: 'Converting',
  wide: 'Center crop to 16:9, up to 1920 px wide. Check the edges before converting the full batch.',
  web: 'WebP, up to 1080 px on the longest edge. The original proportions are preserved.',
};
export const batchControls: Record<Locale, typeof en> = {
  en,
  es: {
    add: 'Añadir fotos', folder: 'Añadir carpeta', clear: 'Vaciar', drop: 'Suelta fotos o una carpeta aquí',
    studio: "Abrir el estudio y volver a importar",
    local: 'Procesamiento en este dispositivo', rename: 'Renombrar', convert: 'Redimensionar y convertir',
    format: 'Formato', size: 'Lado mayor', crop: 'Recorte', quality: 'Calidad', original: 'Original',
    download: 'Convertir y descargar', failed: 'Errores', result: 'Última conversión', working: 'Convirtiendo',
    wide: 'Recorte central a 16:9, hasta 1920 px de ancho. Revisa los bordes antes de convertir todo el lote.',
    web: 'WebP, hasta 1080 px en el lado mayor. Se mantienen las proporciones originales.',
  },
  de: {
    add: 'Fotos hinzufügen', folder: 'Ordner hinzufügen', clear: 'Leeren', drop: 'Fotos oder Ordner hier ablegen',
    studio: "Studio öffnen und erneut importieren",
    local: 'Verarbeitung auf diesem Gerät', rename: 'Umbenennen', convert: 'Größe und Format',
    format: 'Format', size: 'Längste Seite', crop: 'Zuschnitt', quality: 'Qualität', original: 'Original',
    download: 'Konvertieren und laden', failed: 'Fehler', result: 'Letzte Konvertierung', working: 'Konvertierung',
    wide: 'Mittiger 16:9-Zuschnitt, bis zu 1920 px breit. Prüfe die Ränder zuerst an einem Bild.',
    web: 'WebP mit bis zu 1080 px an der längsten Seite. Das Seitenverhältnis bleibt erhalten.',
  },
  fr: {
    add: 'Ajouter des photos', folder: 'Ajouter un dossier', clear: 'Vider', drop: 'Déposez vos photos ou un dossier ici',
    studio: "Ouvrir le studio et réimporter",
    local: 'Traitement sur cet appareil', rename: 'Renommer', convert: 'Redimensionner et convertir',
    format: 'Format', size: 'Côté le plus long', crop: 'Recadrage', quality: 'Qualité', original: 'Original',
    download: 'Convertir et télécharger', failed: 'Échecs', result: 'Dernière conversion', working: 'Conversion',
    wide: 'Recadrage centré en 16:9, jusqu’à 1920 px de large. Vérifiez les bords avant de convertir le lot.',
    web: 'WebP, jusqu’à 1080 px sur le grand côté. Les proportions sont conservées.',
  },
  ja: {
    add: '写真を追加', folder: 'フォルダを追加', clear: 'クリア', drop: '写真またはフォルダをここにドロップ',
    studio: "スタジオで写真を再読み込み",
    local: 'この端末内で処理します', rename: '名前変更', convert: 'サイズ変更と変換',
    format: '形式', size: '長辺の上限', crop: '切り抜き', quality: '画質', original: '元のまま',
    download: '変換してダウンロード', failed: '失敗', result: '前回の変換', working: '変換中',
    wide: '中央を16:9に切り抜き、横幅を最大1920 pxにします。一括処理の前に端の写りを確認してください。',
    web: '縦横比を保ち、長辺が最大1080 pxのWebPに変換します。',
  },
  pt: {
    add: 'Adicionar fotos', folder: 'Adicionar pasta', clear: 'Limpar', drop: 'Solte fotos ou uma pasta aqui',
    studio: "Abrir o estúdio e importar novamente",
    local: 'Processamento neste dispositivo', rename: 'Renomear', convert: 'Redimensionar e converter',
    format: 'Formato', size: 'Lado maior', crop: 'Corte', quality: 'Qualidade', original: 'Original',
    download: 'Converter e baixar', failed: 'Falhas', result: 'Última conversão', working: 'Convertendo',
    wide: 'Corte central em 16:9 com até 1920 px de largura. Confira as bordas antes de converter o lote.',
    web: 'WebP com até 1080 px no lado maior. As proporções originais são mantidas.',
  },
};
