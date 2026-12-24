import apiClient from './apiClient.js'

// Thay adapter HTTP trong các test nghiệp vụ, vẫn đi qua cấu hình và xử lý Axios thật.
export function giaLapAxios(t, xuLy) {
  const adapterCu = apiClient.defaults.adapter
  const mock = t.mock.fn(async (config) => {
    const response = await xuLy(config)
    return {
      status: response.status,
      headers: Object.fromEntries(response.headers),
      data:
        config.responseType === 'arraybuffer'
          ? await response.arrayBuffer()
          : config.responseType === 'blob'
            ? await response.blob()
            : await response.text(),
      config,
    }
  })
  apiClient.defaults.adapter = mock
  t.after(() => {
    apiClient.defaults.adapter = adapterCu
  })
  return mock
}
