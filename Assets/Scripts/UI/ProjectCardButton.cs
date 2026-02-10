using UnityEngine;
using UnityEngine.EventSystems;

namespace PortfolioHub.UI
{
    public sealed class ProjectCardButton : MonoBehaviour, IPointerClickHandler
    {
        [SerializeField] private string slug = "project-1";
        [SerializeField] private WebGL.WebGLProjectBridge bridge;

        public void OnPointerClick(PointerEventData eventData)
        {
            if (bridge == null)
            {
                Debug.LogWarning("[ProjectCardButton] Missing bridge reference.");
                return;
            }

            bridge.Open(slug);
        }
    }
}
