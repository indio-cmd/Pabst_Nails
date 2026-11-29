const PHOTO_DIRECTORY = '/images/servicos/'

function photo(fileName, phase) {
  return {
    src: `${PHOTO_DIRECTORY}${encodeURIComponent(fileName)}`,
    phase,
  }
}

const servicePhotoCatalog = {
  'alongamento f1': {
    images: [
      photo('aalongamentomoldef1.jpg'),
      photo('alongamentomoldef1-2.jpg'),
      photo('alongamentomoldef1-3.jpg'),
    ],
  },
  'alongamento tips': {
    images: [photo('alongamentotips.jpg')],
  },
  blindagem: {
    images: [
      photo('blindagem.jpg'),
      photo('blindagem2.jpg'),
      photo('blindagem3.jpg'),
    ],
  },
  'esmaltação em gel': {
    images: [
      photo('esmaltacaoemgel.jpg'),
      photo('esmaltaçãoemgel2.jpg'),
      photo('esmaltaçãoemgel3.jpg'),
    ],
  },
  manicure: {
    images: [photo('manicure.jpg')],
  },
  'manutenção molde f1': {
    images: [
      photo('alongamoldf1antes-1.jpg', 'Antes'),
      photo('alongamoldf1depois-1.jpg', 'Depois'),
      photo('alongamoldf1antes-2.jpg', 'Antes'),
      photo('alongamoldf1depois-2.jpg', 'Depois'),
      photo('alongamoldf1antes-3.jpg', 'Antes'),
      photo('alongamoldf1depois-3.jpg', 'Depois'),
    ],
    coverIndex: 1,
  },
  'manutenção tips': {
    images: [
      photo('alongamtipsmanuantes-1.jpg', 'Antes'),
      photo('alongamtipsmanudepois-1.jpg', 'Depois'),
    ],
    coverIndex: 1,
  },
  'nail art': {
    images: [
      photo('nailtart.jpg'),
      photo('nailtart2.jpg'),
      photo('nailtart3.jpg'),
    ],
  },
  pedicure: {
    images: [photo('pedicure2.jpg')],
  },
  remoção: {
    images: [],
  },
}

function normalizeServiceName(name) {
  return String(name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLocaleLowerCase('pt-BR')
}

export function getServicePhotos(serviceName) {
  const normalizedName = normalizeServiceName(serviceName)
  const catalogKey = Object.keys(servicePhotoCatalog).find(
    (name) => normalizeServiceName(name) === normalizedName,
  )

  if (!catalogKey) return { images: [] }

  const gallery = servicePhotoCatalog[catalogKey]
  return {
    ...gallery,
    images: gallery.images.map((image) => ({
      ...image,
      alt: image.phase
        ? `${serviceName} — ${image.phase.toLocaleLowerCase('pt-BR')}`
        : `${serviceName} — foto do procedimento`,
    })),
  }
}
