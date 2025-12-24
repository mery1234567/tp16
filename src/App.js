import { useState } from 'react';
import { useQuery, useMutation, gql } from '@apollo/client';

// Les requêtes GraphQL – CORRIGÉES (backticks fermés !)
const GET_DATA = gql`
  query {
    allComptes { 
      id 
      solde 
      type 
      dateCreation 
    }
    totalSolde { 
      count 
      sum 
      average 
    }
  }
`;

const CREATE_COMPTE = gql`
  mutation ($solde: Float!, $type: TypeCompte!) {
    saveCompte(compte: { solde: $solde, type: $type }) {
      id 
      solde 
      type
    }
  }
`;

function App() {
  const [solde, setSolde] = useState('');
  const [type, setType] = useState('COURANT');

  const { data, loading, error, refetch } = useQuery(GET_DATA);
  const [createCompte, { loading: creating }] = useMutation(CREATE_COMPTE);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!solde) return;
    await createCompte({ 
      variables: { solde: parseFloat(solde), type } 
    });
    setSolde('');
    refetch(); // recharge les données
  };

  if (loading) return <p className="p-10 text-center text-xl">Chargement des comptes...</p>;
  if (error) return <p className="p-10 text-red-600 text-center">Erreur : ton backend GraphQL n'est pas lancé (vérifie localhost:8080 ou 8082)</p>;

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', padding: '40px', maxWidth: '1000px', margin: '0 auto' }}>
      <h1 style={{ textAlign: 'center', color: '#333', fontSize: '2.5em', marginBottom: '30px' }}>
        Banque GraphQL – TP React
      </h1>

      {/* Formulaire création */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '15px', marginBottom: '50px', flexWrap: 'wrap' }}>
        <input
          type="number"
          step="0.01"
          placeholder="Solde initial (ex: 1500.50)"
          value={solde}
          onChange={(e) => setSolde(e.target.value)}
          style={{ padding: '12px', fontSize: '16px', flex: '1', minWidth: '200px' }}
          required
        />
        <select 
          value={type} 
          onChange={(e) => setType(e.target.value)} 
          style={{ padding: '12px', fontSize: '16px' }}
        >
          <option value="COURANT">Courant</option>
          <option value="EPARGNE">Épargne</option>
          <option value="ENTREPRISE">Entreprise</option>
          <option value="ETUDIANT">Étudiant</option>
        </select>
        <button 
          type="submit" 
          disabled={creating}
          style={{ 
            padding: '12px 30px', 
            background: creating ? '#666' : '#007bff', 
            color: 'white', 
            border: 'none', 
            borderRadius: '8px',
            fontSize: '16px',
            cursor: creating ? 'not-allowed' : 'pointer'
          }}
        >
          {creating ? 'Création...' : 'Créer le compte'}
        </button>
      </form>

    {/* Stats */}
<div style={{ background: '#e3f2fd', padding: '25px', borderRadius: '12px', marginBottom: '40px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
  <h2 style={{ margin: '0 0 15px 0', color: '#1565c0' }}>Statistiques Globales</h2>
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
    <div><strong>Nombre de comptes :</strong> {data?.totalSolde?.count ?? '0'}</div>
    <div><strong>Solde total :</strong> {(data?.totalSolde?.sum ?? 0).toFixed(2)} €</div>
    <div><strong>Solde moyen :</strong> {(data?.totalSolde?.average ?? 0).toFixed(2)} €</div>
  </div>
</div>

{/* Liste des comptes */}
<h2 style={{ color: '#333', marginBottom: '20px' }}>Liste des comptes bancaires</h2>
<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
  {(data?.allComptes || []).map(c => (
    <div key={c.id} style={{ 
      border: '2px solid #007bff', 
      padding: '20px', 
      borderRadius: '12px', 
      background: 'white',
      boxShadow: '0 4px 15px rgba(0,123,255,0.2)'
    }}>
      <p style={{ margin: '8px 0', fontSize: '1.1em' }}>
        <strong>ID :</strong> <span style={{ color: '#007bff' }}>#{c.id}</span>
      </p>
      <p style={{ margin: '8px 0', fontSize: '1.5em', fontWeight: 'bold', color: '#2e7d32' }}>
        {c.solde.toFixed(2)} €
      </p>
      <p style={{ margin: '8px 0', textTransform: 'capitalize', color: '#555' }}>
        <strong>Type :</strong> {c.type.toLowerCase()}
      </p>
      <small style={{ color: '#888' }}>Créé le {c.dateCreation}</small>
    </div>
  ))}
</div>
    </div>
  );
}

export default App;