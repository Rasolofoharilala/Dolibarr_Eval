# TODO — Exploration de Dolibarr (Compréhension des modules)

Objectif : comprendre le **modèle de données** et les **workflows** des modules GRH,
Produit, Entrepôt, Congé et Note de frais — pour préparer la NewApp (API, réinitialisation, import).

> Accès : http://localhost:8080 — login `admin` / `admin`
> API explorer : http://localhost:8080/api/index.php/explorer/

---

## 0. Préalable — activer les modules

**Configuration → Modules/Applications**, puis activer :

- [ ] **Produits** (catégorie *Gestion produits*)
- [ ] **Stocks / Entrepôts** (catégorie *Gestion produits*)
- [ ] **Gestion des Ressources Humaines (GRH)** → active **Congés** + **Notes de frais**
- [ ] **Utilisateurs & Groupes** (normalement déjà actif — base de la GRH)

> 💡 Après activation, clique sur l'icône ⚙️ (Configurer) de chaque module : c'est là qu'on voit la logique métier.

---

## 1. GRH (Ressources Humaines) — le socle

Congés et notes de frais reposent sur les **utilisateurs** et leur **hiérarchie** (qui valide quoi).

- [ ] **Utilisateurs & Groupes → créer 2-3 utilisateurs** (1 manager, 2 employés)
- [ ] Renseigner le champ **« Responsable hiérarchique (N+1) »** → c'est lui qui validera
- [ ] Repérer les onglets d'une fiche user : **Permissions**, **RH** (salaire, date d'embauche), **Congés**
- [ ] **Configuration → GRH** : noter les options globales (qui peut valider, etc.)
- [ ] 📝 Table clé : `llx_user`

---

## 2. Produit (Produits & Services)

- [ ] **Produits → Nouveau produit** : créer un produit *physique* (type « Produit ») — seuls les produits sont gérés en stock, pas les services
- [ ] Créer aussi un **Service** → comparer les deux fiches (pas d'onglet stock sur un service)
- [ ] Renseigner : **Référence**, **Libellé**, **prix de vente**, **prix d'achat**, **TVA**
- [ ] Explorer les onglets : **Prix**, **Stock**, **Fournisseurs**, **Documents**
- [ ] Tester une **catégorie de produits** (Configuration → Catégories) et y ranger le produit
- [ ] 📝 Tables clés : `llx_product` (produit), `llx_product_price` (prix)

---

## 3. Entrepôt (Stocks)

Produit et entrepôt sont liés par les **mouvements de stock**.

- [ ] **Stocks → Entrepôts → Nouvel entrepôt** : en créer 2 (« Magasin », « Réserve »)
- [ ] Fiche produit → onglet **Stock** → faire une **correction de stock** (entrée manuelle dans un entrepôt)
- [ ] Faire un **transfert de stock** entre les 2 entrepôts
- [ ] **Stocks → Mouvements de stock** → chaque entrée/sortie est tracée (date, qui, quantité, entrepôt)
- [ ] Observer **stock physique vs stock virtuel** sur la fiche produit
- [ ] 📝 Tables clés : `llx_entrepot` (entrepôts), `llx_product_stock` (stock par entrepôt), `llx_stock_mouvement` (historique)

---

## 4. Congé (Leave / Holiday)

Workflow de validation : **Brouillon → À approuver → Approuvé / Refusé**.

- [ ] **Configuration → Congés** : définir les **types de congés** (payés, RTT, maladie…) et créditer un **solde** aux employés
- [ ] Se connecter en **employé** → **GRH → Congés → Nouvelle demande** → soumettre
- [ ] Se reconnecter en **manager (N+1)** → **approuver ou refuser**
- [ ] Vérifier que le **solde a été décrémenté** après approbation
- [ ] Repérer le **statut** à chaque étape
- [ ] 📝 Tables clés : `llx_holiday` (demandes), `llx_holiday_users` (soldes par user/type), `llx_c_holiday_types`

---

## 5. Note de frais (Expense Report)

Workflow : **Brouillon → Validé → Approuvé → Payé**.

- [ ] **Configuration → Notes de frais** : vérifier les **types de frais** (repas, transport, hôtel…)
- [ ] En **employé** → **GRH → Notes de frais → Nouvelle** → ajouter **plusieurs lignes** (date, type, montant TTC, TVA)
- [ ] **Valider** puis faire **approuver** par le N+1
- [ ] Passer au statut **« Payé »** → comprendre le lien avec la comptabilité/banque
- [ ] 📝 Tables clés : `llx_expensereport` (en-tête), `llx_expensereport_det` (lignes de frais)

---

## 6. Bonus — préparer la NewApp 🎯

- [ ] Ouvrir l'**explorateur d'API** : http://localhost:8080/api/index.php/explorer/
- [ ] **Configuration → Modules → API/Web services** : générer une **clé API** pour l'admin
- [ ] Tester un `GET` sur `/products`, `/warehouses`, `/expensereports`, `/holidays` dans l'explorateur
- [ ] Noter les endpoints disponibles → ce sont ceux que la NewApp VueTS consommera
- [ ] 📝 Pour la feature **réinitialisation** : `docker compose down -v` remet tout à zéro,
      mais la feature devra plutôt reset via **API ou SQL ciblé** (pas tout casser)

---

## Méthode — le réflexe en 3 temps

Pour chaque module, vérifier la donnée de 3 façons :

1. **Créer** la donnée via l'interface web
2. **Retrouver** en base :
   ```bash
   docker compose exec mariadb mysql -udolibarr -pdolibarr dolibarr -e "SELECT * FROM llx_product LIMIT 5;"
   ```
3. **Retrouver** via l'API (explorer ou `curl`)

Quand tu sais faire les 3, tu as vraiment compris le module.
