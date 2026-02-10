using System;
using PortfolioHub.WebGL;
using UnityEngine;
using UnityEngine.UIElements;

namespace PortfolioHub.UI
{
    /// <summary>
    /// Minimal UI Toolkit controller that wires the 3 card buttons to WebGLProjectBridge.
    /// Requires a UIDocument on the same GameObject.
    /// </summary>
    public sealed class HubUiToolkitController : MonoBehaviour
    {
        [Header("References")]
        [SerializeField] private UIDocument uiDocument;
        [SerializeField] private WebGLProjectBridge bridge;

        [Header("Slugs")]
        [SerializeField] private string project1Slug = "project-1";
        [SerializeField] private string project2Slug = "project-2";
        [SerializeField] private string project3Slug = "project-3";

        private bool isBound;

        private void Reset()
        {
            uiDocument = GetComponent<UIDocument>();
        }

        private void OnEnable()
        {
            if (uiDocument == null)
            {
                Debug.LogError("[HubUiToolkitController] Missing UIDocument reference.");
                return;
            }
            if (bridge == null)
            {
                Debug.LogError("[HubUiToolkitController] Missing WebGLProjectBridge reference.");
                return;
            }

            if (isBound) return;
            isBound = true;

            var root = uiDocument.rootVisualElement;

            // Tabs
            var tabAbout = root.Q<Button>("tab-about");
            var tabPortfolio = root.Q<Button>("tab-portfolio");
            var tabWork = root.Q<Button>("tab-work");
            var tabContact = root.Q<Button>("tab-contact");

            var sectionAbout = root.Q<VisualElement>("section-about");
            var sectionPortfolio = root.Q<VisualElement>("section-portfolio");
            var sectionWork = root.Q<VisualElement>("section-work");
            var sectionContact = root.Q<VisualElement>("section-contact");

            void Activate(Button tab, VisualElement section)
            {
                // Tabs
                SetActive(tabAbout, tab == tabAbout);
                SetActive(tabPortfolio, tab == tabPortfolio);
                SetActive(tabWork, tab == tabWork);
                SetActive(tabContact, tab == tabContact);

                // Sections
                SetActive(sectionAbout, section == sectionAbout);
                SetActive(sectionPortfolio, section == sectionPortfolio);
                SetActive(sectionWork, section == sectionWork);
                SetActive(sectionContact, section == sectionContact);
            }

            if (tabAbout != null) tabAbout.clicked += () => Activate(tabAbout, sectionAbout);
            if (tabPortfolio != null) tabPortfolio.clicked += () => Activate(tabPortfolio, sectionPortfolio);
            if (tabWork != null) tabWork.clicked += () => Activate(tabWork, sectionWork);
            if (tabContact != null) tabContact.clicked += () => Activate(tabContact, sectionContact);

            // Default tab
            Activate(tabPortfolio, sectionPortfolio);

            // Portfolio cards
            BindCard(root, "card-project-1", project1Slug);
            BindCard(root, "card-project-2", project2Slug);
            BindCard(root, "card-project-3", project3Slug);
        }

        private void OnDisable()
        {
            // UI Toolkit button.clicked uses delegates; keep it simple and just rebind on next enable.
            isBound = false;
        }

        private static void SetActive(VisualElement element, bool active)
        {
            if (element == null) return;
            if (active) element.AddToClassList("ph-active");
            else element.RemoveFromClassList("ph-active");
        }

        private void BindCard(VisualElement root, string buttonName, string slug)
        {
            var button = root.Q<Button>(buttonName);
            if (button == null)
            {
                Debug.LogWarning($"[HubUiToolkitController] Button not found: {buttonName}");
                return;
            }

            button.clicked += () => bridge.Open(slug);
        }
    }
}
