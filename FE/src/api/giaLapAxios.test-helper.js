import { axiosClient } from './apiClient.js'

// Thay adapter HTTP trong các test nghiệp vụ, vẫn đi qua cấu hình và xử lý Axios thật.
export function giaLapAxios(t, xuLy) {
  const adapterCu = axiosClient.defaults.adapter
  const mock = t.mock.fn(async (config) => {
    const response = await xuLy(config)
    return {
      status: response.status,
      headers: Object.fromEntries(response.headers),
      data: await response.arrayBuffer(),
      config,
    }
  })
  axiosClient.defaults.adapter = mock
  t.after(() => { axiosClient.defaults.adapter = adapterCu })
  return mock
}
