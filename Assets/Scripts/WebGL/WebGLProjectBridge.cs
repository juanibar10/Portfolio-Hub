using System;
using System.Runtime.InteropServices;
using UnityEngine;

namespace PortfolioHub.WebGL
{
    public sealed class WebGLProjectBridge : MonoBehaviour
    {
#if UNITY_WEBGL && !UNITY_EDITOR
        [DllImport("__Internal")] private static extern void Hub_OpenProject(string slug);
        [DllImport("__Internal")] private static extern void Hub_CloseProject();
#endif

        public event Action<string> ProjectOpened;
        public event Action ProjectClosed;

        public void Open(string slug)
        {
    #if DEVELOPMENT_BUILD
            Debug.Log($"[WebGLProjectBridge] OpenProject('{slug}')");
    #endif
#if UNITY_WEBGL && !UNITY_EDITOR
            Hub_OpenProject(slug);
#else
            Debug.Log($"[WebGLProjectBridge] OpenProject('{slug}') (no-op outside WebGL runtime)");
#endif
        }

        public void Close()
        {
    #if DEVELOPMENT_BUILD
            Debug.Log("[WebGLProjectBridge] CloseProject()");
    #endif
#if UNITY_WEBGL && !UNITY_EDITOR
            Hub_CloseProject();
#else
            Debug.Log("[WebGLProjectBridge] CloseProject() (no-op outside WebGL runtime)");
#endif
        }

        // Called from JS via SendMessage("JSBridge", "OnProjectOpened", slug)
        public void OnProjectOpened(string slug)
        {
            Debug.Log($"[WebGLProjectBridge] OnProjectOpened('{slug}')");
            ProjectOpened?.Invoke(slug);
        }

        // Called from JS via SendMessage("JSBridge", "OnProjectClosed")
        public void OnProjectClosed()
        {
            Debug.Log("[WebGLProjectBridge] OnProjectClosed()");
            ProjectClosed?.Invoke();
        }
    }
}
