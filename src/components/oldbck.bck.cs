const updateModelOrientation = () => {
            if (lightcycleModel) {
                // Ensure the model always faces the direction of movement
                lightcycleModel.rotation.y = Math.PI;
            }
        };

        const createWalls = (): THREE.Object3D[] => {
            const wallGeometry = new THREE.PlaneGeometry(gridSize * 2, 3);
            return [
                new THREE.Object3D().add(new THREE.Mesh(wallGeometry, wallMaterial)),
                new THREE.Object3D().add(new THREE.Mesh(wallGeometry, wallMaterial)),
                new THREE.Object3D().add(new THREE.Mesh(wallGeometry, wallMaterial)),
                new THREE.Object3D().add(new THREE.Mesh(wallGeometry, wallMaterial))
            ];
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            switch (event.code) {
                case 'Space':
                    isMoving.value = !isMoving.value;
                    break;
                case 'ArrowLeft':
                case 'ArrowRight':
                    if (isMoving.value) {
                        const rotationAngle = event.code === 'ArrowLeft' ? Math.PI / 2 : -Math.PI / 2;
                        player.rotate(rotationAngle);

                        // Update direction
                        direction.value.applyAxisAngle(new THREE.Vector3(0, 1, 0), rotationAngle);

                        // Rotate the player
                        // player.rotateY(rotationAngle);

                        // Ensure the model's rotation matches the player's rotation
                        if (lightcycleModel) {
                            lightcycleModel.rotation.y = Math.PI;
                        }

                        // Change active segment material to inactive
                        if (activeTrailSegment) {
                            activeTrailSegment.material = inactiveSegmentMaterial.clone();
                        }

                        // Reduce speed by a third, but not below base speed
                        currentSpeed.value = Math.max(currentSpeed.value * (2 / 3), baseSpeed);

                        // Start new segment
                        lastTrailPosition.copy(player.object.position);
                        activeTrailSegment = null;

                        // Immediately update camera position after turn
                        // updateCameraPosition(true);
                    }
            }
        };

        const updateOrbitingCamera = () => {
            orbitAngle += orbitSpeed;
            const x = Math.cos(orbitAngle) * orbitRadius;
            const z = Math.sin(orbitAngle) * orbitRadius;
            camera.position.set(x, 2, z);
            camera.lookAt(player.object.position);
        };

        const updatePlayerPosition = () => {
            if (isMoving.value) {
                const isNearWallOrTrail = checkProximity();

                if (isNearWallOrTrail) {
                    isAccelerating = true;
                    currentSpeed.value = Math.min(currentSpeed.value + accelerationRate, maxSpeed);
                } else {
                    isAccelerating = false;
                    currentSpeed.value = Math.max(currentSpeed.value - accelerationRate / 5, baseSpeed);
                }
                // const newPosition = player.position.clone().add(direction.value.clone().multiplyScalar(currentSpeed));
                // player.rotation.y = Math.atan2(direction.value.x, direction.value.z);
                player.updatePosition(currentSpeed);

                if (checkCollision(CollisionType.WALL) || checkCollision(CollisionType.TRAIL)) {
                    endGame();
                    return;
                }

                updateTrail();
                // updatePlayerAppearance(isAccelerating);
                updateSpeedLines();

                // Update store with new position
                gameStore.updatePlayerPosition({
                    x: player.object.position.x,
                    y: player.object.position.y,
                    z: player.object.position.z
                });

                updateCameraPosition();
                updateScoreIndicatorPosition();
            }
        };

        // const updatePlayerAppearance = (isAccelerating: boolean) => {
        //     const intensityFactor = (currentSpeed - baseSpeed) / (maxSpeed - baseSpeed);
        //     if (isAccelerating) {
        //         player.material.emissive.setHex(0xffffff); // White glow
        //         player.material.emissiveIntensity = intensityFactor;
        //     } else {
        //         player.material.emissive.setHex(0x000000); // No glow
        //         player.material.emissiveIntensity = 0;
        //     }
        // };

        const createSpeedLines = () => {
            const geometry = new THREE.BufferGeometry();
            const positions = new Float32Array(speedLineCount * 6);
            const material = new THREE.LineBasicMaterial({
                color: 0xffffff,
                linewidth: 8,
                // transparent: true,
                // opacity: 0.7
            });

            geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            speedLines = new THREE.LineSegments(geometry, material);
            speedLines.visible = false;
            scene.add(speedLines);
        };

        const updateSpeedLines = () => {
            if (!isAccelerating || currentSpeed.value <= baseSpeed) {
                speedLines.visible = false;
                return;
            }

            speedLines.visible = true;
            const positions = speedLines.geometry.attributes.position.array as Float32Array;
            const speedFactor = (currentSpeed.value - baseSpeed) / (maxSpeed - baseSpeed);

            // Position slightly behind the player
            const behindPlayer = player.object.position.clone().sub(direction.value.clone().multiplyScalar(0.5));

            for (let i = 0; i < speedLineCount * 6; i += 6) {
                const spread = (Math.random() - 0.5) * 1; // Spread lines horizontally
                const length = (Math.random() * 200 + 3) * speedFactor; // Longer lines

                // Calculate offset perpendicular to movement direction
                const perpendicular = new THREE.Vector3(-direction.value.z, 0, direction.value.x).multiplyScalar(spread);

                // Start point of the line (behind the player)
                positions[i] = behindPlayer.x + perpendicular.x;
                positions[i + 1] = behindPlayer.y + .5;
                positions[i + 2] = behindPlayer.z + perpendicular.z;

                // End point of the line (further behind)
                positions[i + 3] = positions[i] - direction.value.x * length;
                positions[i + 4] = behindPlayer.y + .5;
                positions[i + 5] = positions[i + 2] - direction.value.z * length;
            }

            speedLines.geometry.attributes.position.needsUpdate = true;
            (speedLines.material as THREE.LineBasicMaterial).opacity = Math.min(speedFactor * 1.5, 1);
        };

        const updateTrail = () => {
            if (isMoving.value) {
                if (!activeTrailSegment) {
                    // Create the initial trail segment
                    const segmentGeometry = new THREE.PlaneGeometry(1, trailHeight);
                    activeTrailSegment = new THREE.Mesh(segmentGeometry, activeSegmentMaterial);
                    scene.add(activeTrailSegment);
                    trailSegments.push(activeTrailSegment);

                    // Set initial position and orientation
                    activeTrailSegment.position.copy(player.object.position);
                    activeTrailSegment.position.y = trailHeight / 2;
                    activeTrailSegment.lookAt(player.object.position.clone().add(direction.value));
                    activeTrailSegment.rotateY(Math.PI / 2);

                    // If this is the first segment ever, set lastTrailPosition to player's position
                    if (trailSegments.length === 1) {
                        lastTrailPosition.copy(player.object.position);
                    }
                }
                const trailLength = player.object.position.distanceTo(lastTrailPosition);
                activeTrailSegment.scale.x = trailLength;

                const midPoint = new THREE.Vector3().addVectors(player.object.position, lastTrailPosition).multiplyScalar(0.5);
                activeTrailSegment.position.copy(midPoint);
                activeTrailSegment.position.y = trailHeight / 2;

                const movementDirection = new THREE.Vector3().subVectors(player.object.position, lastTrailPosition).normalize();
                activeTrailSegment.lookAt(activeTrailSegment.position.clone().add(movementDirection));
                activeTrailSegment.rotateY(Math.PI / 2);

                // Update trail length in shader for active segment
                (activeTrailSegment.material as THREE.ShaderMaterial).uniforms.trailLength.value = trailLength;
            }
            // When not moving, we do nothing, preserving the current state of the trail
        };

        const createScoreIndicator = () => {
            const texture = createScoreIndicatorTexture(gameScore.value);
            const material = new THREE.SpriteMaterial({ map: texture });
            scoreIndicator = new THREE.Sprite(material);
            scoreIndicator.scale.set(1, 1, 1); // Adjust scale as needed
            scene.add(scoreIndicator);
        }

        const startScoreCounter = () => {
            setInterval(() => {
                if (isMoving.value) {
                    gameScore.value += currentSpeed.value * 100;
                    updateScoreIndicator(gameScore.value);
                }
            }, 10);
        }

        function updateScoreIndicator(score: number) {
            const texture = createScoreIndicatorTexture(score);
            scoreIndicator.material.map = texture;
            scoreIndicator.material.map.needsUpdate = true;
        }

        function updateScoreIndicatorPosition() {
            const offset = new THREE.Vector3(0, 2, 0); // Adjust the offset as needed
            scoreIndicator.position.copy(player.object.position.clone().add(offset));
        }

        const createScoreIndicatorTexture = (score: number): THREE.Texture => {
            const canvas = document.createElement('canvas');
            canvas.width = 128; // Adjust size as needed
            canvas.height = 64;
            const context = canvas.getContext('2d');
            context.fillStyle = '#FFF'; // Text color
            context.font = '24px Arial';
            context.fillText(score.toFixed(0), 10, 20); // Adjust text position and content as needed

            const texture = new THREE.CanvasTexture(canvas);
            return texture;
        }

        const resetGame = () => {
            // Reset player position and orientation
            player.resetPosition();
            currentSpeed.value = baseSpeed;

            // Reset lightcycle model orientation
            if (lightcycleModel) {
                lightcycleModel.rotation.y = Math.PI;
            }

            currentSpeed.value = baseSpeed;
            isAccelerating = false;
            speedLines.visible = false;

            // Reset camera
            updateCameraPosition(true);

            // Reset orbit angle
            orbitAngle = 0;

            // Clear trail
            trailSegments.forEach(segment => {
                scene.remove(segment);
                segment.geometry.dispose();
            });
            activeSegmentMaterial.dispose();
            inactiveSegmentMaterial.dispose();
            trailSegments = [];
            activeTrailSegment = null;
            lastTrailPosition.copy(player.object.position);
            // updatePlayerAppearance(isAccelerating);

            // Reset game state
            isMoving.value = false;
            gameScore.value = 0;
            updateScoreIndicator(gameScore.value);
            updateScoreIndicatorPosition();
            // gameStore.resetGame();
        };

        const endGame = () => {
            isMoving.value = false;
            gameStore.endGame();
            alert('Game Over! You\'re score: ' + parseInt(gameScore.value) + '!');
            resetGame();
        };

        const handleResize = () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        };

        const animate = () => {
            requestAnimationFrame(animate);
            if (isMoving.value) {
                updatePlayerPosition();
                updateCameraPosition();
            } else {
                updateOrbitingCamera();
            }
            // updateTrailMaterialTime();
            updateModelOrientation();
            renderer.render(scene, camera);
        };

        onMounted(() => {
            initThree();
            animate();
            gameStore.startGame();
            // Focus the canvas so it can receive keyboard events
            const canvas = document.getElementById('game-canvas');
            if (canvas) canvas.focus();
            window.addEventListener('resize', handleResize);
        });

        onUnmounted(() => {
            gameStore.endGame();
            // Remove event listeners if needed
            // scene.dispose();
            renderer.dispose();
            window.removeEventListener('resize', handleResize);
        });

        return {
            handleKeyDown
        };