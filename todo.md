# Project TODO

## Fonctionnalités à implémenter

- [x] Ajouter un onglet "Éditer Logigramme" dans la page ProcessDetail
- [x] Intégrer le composant MermaidEditor dans l'onglet Logigramme
- [x] Connecter le formulaire d'édition des processus à l'API tRPC
- [x] Permettre l'édition de tous les champs (objectif, entrées, sorties, documents, problèmes, solutions)
- [x] Sauvegarder automatiquement les modifications en base de données
- [ ] Export PDF des processus
- [ ] Tests unitaires pour l'API
- [ ] Déployer la version finale sur le VPS

## Bugs à Corriger

- [x] La page d'accueil n'affiche pas les modifications de responsable immédiatement après sauvegarde (problème d'invalidation du cache tRPC) - CORRIGÉ : Page d'accueil utilise maintenant trpc.processus.list.useQuery() pour charger les données dynamiquement
- [x] Impossible de modifier les données dans l'onglet "Détails" de la page ProcessDetail - CORRIGÉ : Ajout des fonctions handleAddEtape, handleRemoveEtape et handleUpdateEtape pour permettre l'édition complète des étapes
- [x] La modification du logigramme ne fonctionne pas - CORRIGÉ : Ajout de la mutation updateLogigramme et modification de handleSaveLogigramme pour détecter si un logigramme existe déjà et utiliser update au lieu de create
- [x] Le logigramme ne s'affiche pas visuellement (affiche seulement le code Mermaid brut) - CORRIGÉ : Installation de la bibliothèque Mermaid et réécriture de MermaidEditor.tsx pour utiliser mermaid.render() au lieu de window.mermaid
- [x] Restaurer les logigrammes détaillés originaux pour tous les processus (remplacer le logigramme de test minimaliste) - TERMINÉ : 8 logigrammes détaillés créés avec étapes complètes, décisions et boucles de retour
- [x] Finaliser le processus Commerce avec un logigramme enrichi basé sur toutes les sections (Vue d'ensemble, Détails, Analyse) - TERMINÉ : Logigramme enrichi avec icônes, couleurs, décisions, boucles de retour et responsables + Guide complet de modification créé
- [x] Intégrer Mermaid Live Editor pour permettre l'édition visuelle des logigrammes - TERMINÉ : Éditeur visuel assisté avec 8 boutons d'insertion rapide (étape, décision, flèches, couleurs) + aperçu en temps réel
- [ ] Déployer l'application sur le VPS de production (82.25.115.67:8080) - EN COURS
