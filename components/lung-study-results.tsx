const notebookSource = 'https://github.com/Anshraj77/Lung-Cancer-Detection-using-Machine-Learning-and-Deep-Learning-/blob/0866b8d906e717c2fa3c075b98969f5daeee70ab'

const results = [
  { model: 'SVM', accuracy: '98.64%', precision: '99%', recall: '97%', f1: '98%', split: 'Classical test' },
  { model: 'Random Forest', accuracy: '90.45%', precision: '93%', recall: '78%', f1: '81%', split: 'Classical test' },
  { model: 'KNN', accuracy: '95.45%', precision: '96%', recall: '89%', f1: '91%', split: 'Classical test' },
  { model: 'CNN', accuracy: '100%', precision: '100%', recall: '100%', f1: '100%', split: 'CNN validation' },
]

export function LungStudyResults() {
  return (
    <section className="case-results" aria-labelledby="results-title">
      <h2 id="results-title" className="scroll-mt-24">Model results</h2>
      <p>The notebooks used 1,097 CT images: 561 malignant, 416 normal and 120 benign. Each evaluation split contained 220 images.</p>
      <div className="results-table-wrap">
        <table className="results-table">
          <caption className="sr-only">Accuracy, macro precision, macro recall and macro F1 on the notebook evaluation splits</caption>
          <thead>
            <tr><th scope="col">Model</th><th scope="col">Accuracy</th><th scope="col">Macro precision</th><th scope="col">Macro recall</th><th scope="col">Macro F1</th><th scope="col">Split</th></tr>
          </thead>
          <tbody>
            {results.map(({ model, accuracy, precision, recall, f1, split }) => (
              <tr key={model}><th scope="row">{model}</th><td>{accuracy}</td><td>{precision}</td><td>{recall}</td><td>{f1}</td><td>{split}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>Macro precision and recall give each class equal weight. The classical scores come from the scaled HOG and GLCM run. The CNN scores come from its saved confusion matrix, which recorded 220 correct predictions on the split used for validation during training.</p>
      <p>The notebooks split by image, so slices from the same patient could appear in both sets. The classical notebook also fit its scaler before splitting. Treat these scores as exploratory results for the recorded runs. A patient-level split, train-only scaling and a separate test set would give a stronger comparison.</p>
      <figure className="mt-4">
        <Image src="/lung-cnn-confusion-matrix.png" width={511} height={511} alt="CNN validation confusion matrix with 83 normal, 113 malignant and 24 benign images correctly classified and no off-diagonal counts" className="h-auto w-full max-w-sm rounded-lg" />
        <figcaption className="case-caption">CNN confusion matrix from the saved notebook validation run.</figcaption>
      </figure>
      <ul className="case-source-links" aria-label="Results sources">
        <li><a href={`${notebookSource}/machine%20learning.ipynb`}>Classical models notebook</a></li>
        <li><a href={`${notebookSource}/deep%20learning.ipynb`}>CNN notebook</a></li>
      </ul>
    </section>
  )
}
import Image from 'next/image'

