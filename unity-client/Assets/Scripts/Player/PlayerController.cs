using UnityEngine;
using VAK.Network;

namespace VAK.Player
{
    [RequireComponent(typeof(CharacterController))]
    public class PlayerController : MonoBehaviour
    {
        [Header("AAA Open World Movement Settings")]
        [SerializeField] private float walkSpeed = 4.5f;
        [SerializeField] private float runSpeed = 8.5f;
        [SerializeField] private float jumpHeight = 1.8f;
        [SerializeField] private float gravity = -19.62f;
        [SerializeField] private float rotationSmoothTime = 0.1f;

        [Header("3D Camera Target")]
        [SerializeField] private Transform cameraTransform;

        [Header("Voicecast Magic Animation & VFX")]
        [SerializeField] private ParticleSystem voicecastAuraVFX;
        [SerializeField] private Animator animator;

        private CharacterController _controller;
        private Vector3 _velocity;
        private bool _isGrounded;
        private float _turnSmoothVelocity;

        private void Awake()
        {
            _controller = GetComponent<CharacterController>();
            if (cameraTransform == null && Camera.main != null)
            {
                cameraTransform = Camera.main.transform;
            }
        }

        private void Update()
        {
            HandleGroundedCheck();
            HandleMovement();
            HandleJump();
            HandleVoicecastHotkey();
        }

        private void HandleGroundedCheck()
        {
            _isGrounded = _controller.isGrounded;
            if (_isGrounded && _velocity.y < 0)
            {
                _velocity.y = -2f;
            }
        }

        private void HandleMovement()
        {
            float horizontal = Input.GetAxisRaw("Horizontal");
            float vertical = Input.GetAxisRaw("Vertical");
            Vector3 direction = new Vector3(horizontal, 0f, vertical).normalized;

            bool isSprinting = Input.GetKey(KeyCode.LeftShift);
            float currentSpeed = isSprinting ? runSpeed : walkSpeed;

            if (direction.magnitude >= 0.1f)
            {
                float targetAngle = Mathf.Atan2(direction.x, direction.z) * Mathf.Rad2Deg + cameraTransform.eulerAngles.y;
                float angle = Mathf.SmoothDampAngle(transform.eulerAngles.y, targetAngle, ref _turnSmoothVelocity, rotationSmoothTime);
                transform.rotation = Quaternion.Euler(0f, angle, 0f);

                Vector3 moveDir = Quaternion.Euler(0f, targetAngle, 0f) * Vector3.forward;
                _controller.Move(moveDir.normalized * (currentSpeed * Time.deltaTime));

                if (animator != null)
                {
                    animator.SetFloat("Speed", currentSpeed);
                }
            }
            else
            {
                if (animator != null)
                {
                    animator.SetFloat("Speed", 0f);
                }
            }
        }

        private void HandleJump()
        {
            if (Input.GetButtonDown("Jump") && _isGrounded)
            {
                _velocity.y = Mathf.Sqrt(jumpHeight * -2f * gravity);
                if (animator != null)
                {
                    animator.SetTrigger("Jump");
                }
            }

            _velocity.y += gravity * Time.deltaTime;
            _controller.Move(_velocity * Time.deltaTime);
        }

        private void HandleVoicecastHotkey()
        {
            // Press 'V' or Push-To-Talk for Voicecasting Magic Incantation
            if (Input.GetKeyDown(KeyCode.V))
            {
                TriggerVoicecastStance();
            }
        }

        public void TriggerVoicecastStance()
        {
            Debug.Log("[VAK PlayerController] Casting Runic Voicecast Spell!");
            if (voicecastAuraVFX != null)
            {
                voicecastAuraVFX.Play();
            }
            if (animator != null)
            {
                animator.SetTrigger("VoicecastCast");
            }

            // Send voicecast request over WebSocket to backend
            if (WebSocketClient.Instance != null)
            {
                WebSocketClient.Instance.SendSpeechInput("ひかりをはなた", "ひかりをはなた");
            }
        }
    }
}
