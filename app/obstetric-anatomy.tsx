import { SourceFigure } from "./oral-lesson-ui";
import "./obstetric-lessons.css";

export default function ObstetricAnatomy() {
  return <div className="obstetric-anatomy">
    <div className="obstetric-grid obstetric-anatomy-text">
      <div>
        <h3>Innere Geschlechtsorgane</h3>
        <p>In den Abbildungen rosa markiert.</p>
        <ul className="script-list">
          <li><b>Eierstöcke (Ovarien):</b> Eizellreifung, Eisprung und Hormonbildung.</li>
          <li><b>Eileiter (Tuben):</b> Die Fimbrien nehmen die Eizelle auf. Die Befruchtung findet meist in der Ampulle statt. Flimmerhärchen und Muskelbewegungen transportieren sie über den engen Isthmus Richtung Gebärmutter.</li>
          <li><b>Gebärmutter (Uterus):</b> Fundus, Körper und Gebärmutterhals (Zervix). Die Portio ist der Teil des Gebärmutterhalses, der in die Scheide hineinragt.</li>
          <li><b>Uteruswand:</b> Innen liegt die Schleimhaut (Endometrium) mit Basal- und Funktionsschicht. Darunter liegt die Muskelschicht (Myometrium), die sich bei Wehen zusammenzieht. Außen liegt der Bauchfellüberzug (Perimetrium).</li>
          <li><b>Scheide (Vagina):</b> Verbindet den Gebärmutterhals mit der Scheidenöffnung und ist Teil des Geburtskanals.</li>
          <li><b>Adnexe:</b> Eileiter und Eierstöcke.</li>
        </ul>
      </div>
      <div>
        <h3>Äußere Geschlechtsorgane</h3>
        <p>In den Abbildungen violett markiert.</p>
        <ul className="script-list">
          <li><b>Schamhügel:</b> Fettpolster über der Schambeinfuge.</li>
          <li><b>Große und kleine Schamlippen:</b> Schützen bzw. begrenzen den Scheidenvorhof.</li>
          <li><b>Klitoris:</b> Empfindliches Schwellkörperorgan.</li>
          <li><b>Scheidenvorhof:</b> Hier liegen die Harnröhren- und die Scheidenöffnung; hier münden auch die Bartholin-Drüsen.</li>
        </ul>
      </div>
    </div>
    <div className="figure-grid obstetric-anatomy-figures">
      <SourceFigure src="/lessons/eug/anatomie-frontal-klar.png" alt="Frontalansicht mit Eierstöcken, Eileitern, Gebärmutter und Vulva" caption="Anatomie von vorn" />
      <SourceFigure src="/lessons/eug/anatomie-sagittal-klar.png" alt="Seitlicher Schnitt durch das weibliche Becken mit inneren und äußeren Geschlechtsorganen" caption="Anatomie im Seitenschnitt" />
    </div>
  </div>;
}
