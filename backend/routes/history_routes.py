from flask import Blueprint, request, jsonify
from backend.services.db_service import (
    get_all_analyses,
    get_analysis_by_id,
    get_metrics,
    delete_analysis,
    clear_history
)

history_bp = Blueprint('history_bp', __name__)

@history_bp.route('/history', methods=['GET'])
def get_history():
    """Get all analysis history"""
    try:
        limit = request.args.get('limit', 100, type=int)
        offset = request.args.get('offset', 0, type=int)
        user_id = request.args.get('user_id')

        analyses = get_all_analyses(user_id=user_id, limit=limit, offset=offset)

        return jsonify({
            "success": True,
            "data": analyses,
            "count": len(analyses)
        })

    except Exception as e:
        print(f"Error retrieving history: {e}")
        return jsonify({"error": str(e)}), 500


@history_bp.route('/analysis/<int:analysis_id>', methods=['GET'])
def get_analysis(analysis_id):
    """Get specific analysis by ID"""
    try:
        analysis = get_analysis_by_id(analysis_id)

        if not analysis:
            return jsonify({"error": "Analysis not found"}), 404

        return jsonify({
            "success": True,
            "data": analysis
        })

    except Exception as e:
        print(f"Error retrieving analysis: {e}")
        return jsonify({"error": str(e)}), 500


@history_bp.route('/metrics', methods=['GET'])
def get_combined_metrics():
    """Get combined analytics metrics"""
    try:
        user_id = request.args.get('user_id')
        metrics = get_metrics(user_id=user_id)

        return jsonify({
            "success": True,
            "data": metrics
        })

    except Exception as e:
        print(f"Error retrieving metrics: {e}")
        return jsonify({"error": str(e)}), 500


@history_bp.route('/analysis/<int:analysis_id>', methods=['DELETE'])
def delete_single_analysis(analysis_id):
    """Delete specific analysis"""
    try:
        success = delete_analysis(analysis_id)

        if not success:
            return jsonify({"error": "Analysis not found"}), 404

        return jsonify({
            "success": True,
            "message": "Analysis deleted successfully"
        })

    except Exception as e:
        print(f"Error deleting analysis: {e}")
        return jsonify({"error": str(e)}), 500


@history_bp.route('/history', methods=['DELETE'])
def clear_all_history():
    """Clear all analysis history"""
    try:
        user_id = request.args.get('user_id')

        success = clear_history(user_id=user_id)

        if not success:
            return jsonify({"error": "Failed to clear history"}), 500

        return jsonify({
            "success": True,
            "message": "History cleared successfully"
        })

    except Exception as e:
        print(f"Error clearing history: {e}")
        return jsonify({"error": str(e)}), 500


@history_bp.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy",
        "message": "Backend is running"
    })
