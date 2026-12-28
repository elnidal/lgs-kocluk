import { Link } from 'react-router-dom'
import { Gelisim } from '../parcalar/Gelisim'
import { useOturum } from '../veri/baglam'

export function Gelisimim() {
  const { profil } = useOturum()
  if (!profil) return null

  return (
    <div className="sayfa-yigin">
      <section className="sayfa-ust">
        <div>
          <Link to="/bugun" className="geri-baglantisi">
            ← Bugüne dön
          </Link>
          <h1 className="sayfa-baslik">Gelişimim</h1>
          <p className="ikincil-yazi">Son 8 hafta çalışma ve deneme özeti</p>
        </div>
        <Link to="/ozet" className="dugme dugme--ikincil dugme--kucuk">
          Haftalık özetim
        </Link>
      </section>

      <Gelisim ogrenciId={profil.id} />
    </div>
  )
}
