import NutThaoTac from './NutThaoTac.jsx'

export default function TraLaiAction({ onClick, disabled }) {
  return (
    <NutThaoTac onClick={onClick} disabled={disabled}>
      Yêu cầu chỉnh sửa
    </NutThaoTac>
  )
}
