# Standard Operating Procedure (SOP) - MediCareHub

## 1. Introduction
Ce document définit les procédures opérationnelles standard pour l'utilisation et la maintenance de la plateforme **MediCareHub**. Il s'adresse au personnel administratif (secrétaires), médical (médecins) et technique (administrateurs).

---

## 2. Gestion des Patients (Secrétariat)
### 2.1 Enregistrement d'un Nouveau Patient
1. Naviguer vers **Dashboard > Ajouter Patient** (Raccourci : `P`).
2. Remplir les informations obligatoires (Nom, Prénom, Email, Téléphone).
3. **Cas Mineur** : Renseigner impérativement les informations du tuteur.
4. Obtenir le **Consentement Éclairé** et cocher la case correspondante.
5. Valider la création.

### 2.2 Prise de Rendez-vous
1. Naviguer vers **Dashboard > Rendez-vous** (Raccourci : `R`).
2. Sélectionner le patient et le médecin.
3. Utiliser les **Suggestions Intelligentes** pour trouver un créneau libre.
4. Confirmer la planification. Le patient recevra une notification (si configuré).

---

## 3. Flux Clinique (Médecins)
### 3.1 Gestion de la Consultation
1. Accéder à l'emploi du temps du jour.
2. Cliquer sur **Démarrer Consultation** pour le patient concerné.
3. Renseigner le **Diagnostic** et le **Plan de Traitement**.
4. Valider pour archiver le dossier dans l'historique.

### 3.2 Émission d'Ordonnance
1. Durant ou après la consultation, cliquer sur **Nouvelle Ordonnance**.
2. Rechercher les médicaments dans la base.
3. Préciser le dosage, la durée et les instructions.
4. Finaliser l'ordonnance (génération du PDF).

---

## 4. Gestion Financière (Administration/Comptabilité)
### 4.1 Facturation
1. Les factures sont générées automatiquement après la consultation ou créées manuellement.
2. Vérifier le montant et le solde restant.
3. Pour un paiement, cliquer sur l'icône **Carte/Espèces** sur la facture.
4. Enregistrer le mode de paiement (Espèces, Chèque, TPE).

### 4.2 Gestion des Stocks
1. Surveiller les **Alertes de Stock Critique** sur le tableau de bord financier.
2. En cas de réception de matériel : Effectuer une **Entrée de Stock**.
3. En cas d'utilisation/péremption : Effectuer une **Sortie de Stock**.

---

## 5. Maintenance et Sécurité (Technique)
### 5.1 Sauvegarde des Données
- Les sauvegardes de la base de données SQL sont effectuées quotidiennement à minuit.
- Les fichiers média (ordonnances PDF) sont stockés de manière sécurisée.

### 5.2 Gestion des Accès
- Ne jamais partager les identifiants de connexion.
- Utiliser l'authentification à deux facteurs (OTP) si activée.
- En cas de départ d'un employé, révoquer immédiatement l'accès via le Dashboard Admin.

---

## 6. Support et Incident
1. Pour toute erreur technique (ex: erreur 500), noter l'ID de la transaction.
2. Contacter l'administrateur système via le module de messagerie interne ou par mail support.

---
*Dernière mise à jour : 25 Janvier 2026*
