import cv2
import numpy as np
from skimage.feature import local_binary_pattern, graycomatrix, graycoprops

LBP_POINTS = 24
LBP_RADIUS = 3

def extract_lbp(gray):
    lbp = local_binary_pattern(gray, LBP_POINTS, LBP_RADIUS, method="uniform")
    hist, _ = np.histogram(lbp.ravel(), bins=np.arange(0, LBP_POINTS+3), density=True)
    return hist

def extract_glcm(gray):
    glcm = graycomatrix(gray, distances=[1], angles=[0], levels=256,
                        symmetric=True, normed=True)
    return np.array([
        graycoprops(glcm, "contrast")[0][0],
        graycoprops(glcm, "dissimilarity")[0][0],
        graycoprops(glcm, "homogeneity")[0][0],
        graycoprops(glcm, "energy")[0][0],
        graycoprops(glcm, "correlation")[0][0]
    ])

def extract_features(img):
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    gray = cv2.resize(gray, (256, 256))

    lbp = extract_lbp(gray)
    glcm = extract_glcm(gray)

    return np.concatenate([lbp, glcm])
